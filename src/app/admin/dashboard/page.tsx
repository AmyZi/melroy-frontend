"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { discountLabel } from "@/lib/pricing";
import "@/styles/admin-extras.css";
import { ConfirmProvider, useConfirm } from "@/components/ConfirmDialog";

type Booking = {
  id: string;
  title: string;
  description: string;
  start: string;
  end: string;
  status: string;
  htmlLink: string;
  pending?: boolean;
  reference?: string;
  deposit?: number;
};

type DiscountType = "" | "percent" | "amount";

type Service = {
  id: string;
  title: string;
  price: number;
  category: string;
  available: boolean;
  discountType: DiscountType;
  discountValue: number;
};

type SizeDraft = { label: string; price: string; hours_min: string; hours_max: string };
type Tab = "bookings" | "services";

const EMPTY_SIZE: SizeDraft = { label: "", price: "", hours_min: "", hours_max: "" };
const EMPTY_FORM = {
  title: "",
  category: "",
  price: "",
  hoursNote: "",
  discountType: "" as DiscountType,
  discountValue: "",
};

function DashboardContent() {
  const router = useRouter();
  const confirmAction = useConfirm();

  const [tab, setTab] = useState<Tab>("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingServices, setLoadingServices] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  // add-service form
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [sizes, setSizes] = useState<SizeDraft[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // inline discount editor
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editType, setEditType] = useState<DiscountType>("");
  const [editValue, setEditValue] = useState("");

  const jsonHeaders = { "Content-Type": "application/json" };

  /** One-button message in the app's own style (replaces window.alert). */
  const notify = (title: string, message: string) =>
    confirmAction({ title, message, confirmLabel: "OK", hideCancel: true, tone: "danger" });

  const fetchBookings = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch("/api/admin/bookings");
      if (res.status === 401) {
        router.push("/admin");
        return;
      }
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    }
    setLoadingBookings(false);
  };

  const fetchServices = async () => {
    setLoadingServices(true);
    try {
      const res = await fetch("/api/services");
      const data = await res.json();
      setServices(data.services || []);
    } catch (err) {
      console.error("Failed to fetch services:", err);
    }
    setLoadingServices(false);
  };

  useEffect(() => {
    fetchBookings();
    fetchServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Bookings ── */
  const confirmBooking = async (id: string) => {
    const ok = await confirmAction({
      title: "Confirm booking?",
      message: "Have you received the Swish deposit? This emails the confirmation to the customer.",
      confirmLabel: "Yes, deposit received",
      cancelLabel: "Not yet",
    });
    if (!ok) return;

    setConfirming(id);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: jsonHeaders,
        body: JSON.stringify({ id }),
      });
      if (res.status === 401) {
        router.push("/admin");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        await notify("Could not confirm", data.error || "Could not confirm the booking.");
      } else if (!data.emailSent) {
        await notify(
          "Confirmed, but no email sent",
          "The booking is confirmed, but the email could not be sent. Please contact the customer.",
        );
      }
    } finally {
      await fetchBookings();
      setConfirming(null);
    }
  };

  const cancelBooking = async (id: string) => {
    const ok = await confirmAction({
      title: "Cancel this booking?",
      message: "Swish deposits are refunded by you manually.",
      confirmLabel: "Yes, cancel booking",
      cancelLabel: "Keep booking",
      tone: "danger",
    });
    if (!ok) return;

    setCancelling(id);
    await fetch(`/api/admin/bookings?id=${id}`, { method: "DELETE" });
    await fetchBookings();
    setCancelling(null);
  };

  /* ── Services ── */
  const toggleService = async (service: Service) => {
    setToggling(service.id);
    try {
      const res = await fetch("/api/admin/services/toggle", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({ serviceId: service.id, available: !service.available }),
      });
      if (res.ok) {
        setServices((prev) => prev.map((s) => (s.id === service.id ? { ...s, available: !s.available } : s)));
      }
    } catch (err) {
      console.error("Failed to toggle service:", err);
    }
    setToggling(null);
  };

  const startDiscountEdit = (service: Service) => {
    setEditingId(service.id);
    setEditType(service.discountType);
    setEditValue(service.discountValue ? String(service.discountValue) : "");
  };

  const saveDiscount = async (id: string) => {
    setSaving(true);
    let error: string | null = null;
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: jsonHeaders,
        body: JSON.stringify({ id, discountType: editType, discountValue: Number(editValue) || 0 }),
      });
      const data = await res.json();
      if (!res.ok) {
        error = data.error || "Could not save the discount.";
      } else {
        setServices((prev) =>
          prev.map((s) =>
            s.id === id ? { ...s, discountType: editType, discountValue: editType ? Number(editValue) || 0 : 0 } : s,
          ),
        );
        setEditingId(null);
      }
    } catch {
      error = "Network error. Please check your connection and try again.";
    }
    setSaving(false);
    if (error) await notify("Could not save the discount", error);
  };

  const updateSize = (i: number, field: keyof SizeDraft, value: string) =>
    setSizes((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));

  const createService = async () => {
    setFormError(null);
    if (!form.title.trim()) {
      setFormError("Give the service a name.");
      return;
    }

    const sizePayload = sizes
      .filter((s) => s.label.trim())
      .map((s) => ({
        label: s.label.trim(),
        price: Number(s.price),
        hours_min: Number(s.hours_min),
        hours_max: Number(s.hours_max),
      }));

    if (sizePayload.some((s) => !(s.price > 0) || !(s.hours_min > 0) || !(s.hours_max >= s.hours_min))) {
      setFormError("Check each size: it needs a price and hours (min to max).");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: jsonHeaders,
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category.trim(),
          price: Number(form.price) || 0,
          sizes: sizePayload,
          hoursNote: form.hoursNote.trim(),
          discountType: form.discountType,
          discountValue: Number(form.discountValue) || 0,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/admin");
        return;
      }
      if (!res.ok) {
        setFormError(data.error || "Could not save the service.");
      } else {
        setForm(EMPTY_FORM);
        setSizes([]);
        setShowForm(false);
        await fetchServices();
      }
    } catch {
      setFormError("Network error.");
    }
    setSaving(false);
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin");
  };

  /* ── Helpers ── */
  const parseDescription = (desc: string = "") => {
    const lines = desc.split("\n");
    const name =
      lines
        .find((l) => l.startsWith("Customer:"))
        ?.replace("Customer:", "")
        .trim() ||
      lines[0]?.replace("Kund:", "").trim() ||
      "—";
    const email =
      lines
        .find((l) => l.includes("@"))
        ?.replace("Email:", "")
        .trim() || "—";
    const notes =
      lines
        .find((l) => l.startsWith("Notes:") || l.startsWith("Noteringar:"))
        ?.replace(/Notes:|Noteringar:/, "")
        .trim() || "";
    return { name, email, notes };
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-SE", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Stockholm",
    });

  const today = new Date().toDateString();
  const todayCount = bookings.filter((b) => new Date(b.start).toDateString() === today).length;
  const thisWeek = bookings.filter((b) => {
    const d = new Date(b.start);
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(now.getDate() + 7);
    return d >= now && d <= weekEnd;
  }).length;
  const pendingCount = bookings.filter((b) => b.pending).length;

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <div>
          <div className="admin-title">Dashboard</div>
          <div className="admin-sub">Melroy Beauty Salon · Admin</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          Sign out
        </button>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-num">{bookings.length}</div>
          <div className="stat-label">Upcoming</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{todayCount}</div>
          <div className="stat-label">Today</div>
        </div>
        <div className="stat-card">
          <div className="stat-num">{thisWeek}</div>
          <div className="stat-label">This week</div>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        {(["bookings", "services"] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`admin-tab ${tab === t ? "admin-tab--active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t === "bookings" && pendingCount > 0 && <span className="tab-count">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {/* ── Bookings ── */}
      {tab === "bookings" && (
        <>
          {loadingBookings ? (
            <div className="loader">
              <div className="spinner" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <span className="emoji">📅</span>
              <p>No upcoming bookings.</p>
            </div>
          ) : (
            <div className="bookings-list">
              {bookings.map((booking) => {
                const { name, email, notes } = parseDescription(booking.description);
                return (
                  <div key={booking.id} className={`booking-card ${booking.pending ? "booking-card--pending" : ""}`}>
                    <div>
                      <div className="booking-service">{booking.title}</div>
                      <div className="booking-time">{formatDate(booking.start)}</div>
                      <div className="booking-meta">
                        <span>👤 {name}</span>
                        <span>✉️ {email}</span>
                      </div>
                      {notes && <div className="booking-notes">📝 {notes}</div>}
                      {booking.pending && (
                        <span className="badge badge--pending">
                          Awaiting Swish #{booking.reference} · {booking.deposit} SEK
                        </span>
                      )}
                    </div>
                    <div className="booking-actions">
                      <a className="cal-link" href={booking.htmlLink} target="_blank" rel="noreferrer">
                        View in Calendar →
                      </a>
                      {booking.pending && (
                        <button
                          className="btn btn-primary btn-sm"
                          disabled={confirming === booking.id}
                          onClick={() => confirmBooking(booking.id)}
                        >
                          {confirming === booking.id ? "Confirming..." : "Confirm deposit"}
                        </button>
                      )}
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={cancelling === booking.id}
                        onClick={() => cancelBooking(booking.id)}
                      >
                        {cancelling === booking.id ? "Cancelling..." : "Cancel"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ── Services ── */}
      {tab === "services" && (
        <>
          <p className="admin-note">
            Toggle a service off to show "Not currently taking bookings" in the booking wizard. A discount is subtracted
            from the price customers see, and the deposit is 20% of the discounted total.
          </p>

          {!showForm && (
            <button className="btn btn-primary btn-sm admin-add" onClick={() => setShowForm(true)}>
              + Add service
            </button>
          )}

          {showForm && (
            <div className="service-form">
              <h3 className="service-form__title">New service</h3>
              <div className="service-form__grid">
                <div className="field">
                  <label htmlFor="sf-title">Name *</label>
                  <input
                    id="sf-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="sf-category">Category</label>
                  <input
                    id="sf-category"
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="sf-price">Price (SEK){sizes.length > 0 ? " — set by the sizes below" : " *"}</label>
                  <input
                    id="sf-price"
                    type="number"
                    min={0}
                    disabled={sizes.length > 0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="sf-hours">Duration note</label>
                  <input
                    id="sf-hours"
                    type="text"
                    placeholder="e.g. Time depends on hair length"
                    value={form.hoursNote}
                    onChange={(e) => setForm({ ...form, hoursNote: e.target.value })}
                  />
                </div>
              </div>

              <div className="service-form__section">
                <div className="service-form__label">Sizes (optional)</div>
                {sizes.map((s, i) => (
                  <div key={i} className="size-row">
                    <input
                      aria-label="Size name"
                      placeholder="Medium"
                      value={s.label}
                      onChange={(e) => updateSize(i, "label", e.target.value)}
                    />
                    <input
                      aria-label="Price"
                      type="number"
                      min={1}
                      placeholder="SEK"
                      value={s.price}
                      onChange={(e) => updateSize(i, "price", e.target.value)}
                    />
                    <input
                      aria-label="Hours min"
                      type="number"
                      min={0.5}
                      step={0.5}
                      placeholder="Hrs min"
                      value={s.hours_min}
                      onChange={(e) => updateSize(i, "hours_min", e.target.value)}
                    />
                    <input
                      aria-label="Hours max"
                      type="number"
                      min={0.5}
                      step={0.5}
                      placeholder="Hrs max"
                      value={s.hours_max}
                      onChange={(e) => updateSize(i, "hours_max", e.target.value)}
                    />
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setSizes(sizes.filter((_, idx) => idx !== i))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button className="btn btn-ghost btn-sm" onClick={() => setSizes([...sizes, { ...EMPTY_SIZE }])}>
                  + Add size
                </button>
              </div>

              <div className="service-form__section">
                <div className="service-form__label">Discount (optional)</div>
                <div className="inline-form">
                  <select
                    aria-label="Discount type"
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value as DiscountType })}
                  >
                    <option value="">No discount</option>
                    <option value="percent">Percent (%)</option>
                    <option value="amount">Amount (SEK)</option>
                  </select>
                  {form.discountType && (
                    <input
                      aria-label="Discount value"
                      type="number"
                      min={1}
                      placeholder={form.discountType === "percent" ? "e.g. 15" : "e.g. 100"}
                      value={form.discountValue}
                      onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    />
                  )}
                </div>
              </div>

              {formError && <div className="alert alert-error">{formError}</div>}
              <div className="inline-form">
                <button className="btn btn-primary btn-sm" onClick={createService} disabled={saving}>
                  {saving ? "Saving..." : "Save service"}
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setShowForm(false);
                    setFormError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {loadingServices ? (
            <div className="loader">
              <div className="spinner" />
            </div>
          ) : (
            <div className="bookings-list">
              {services.map((service) => {
                const label = discountLabel({ type: service.discountType, value: service.discountValue });
                const on = service.available !== false;
                return (
                  <div key={service.id} className={`booking-card ${on ? "" : "booking-card--muted"}`}>
                    <div>
                      <div className="booking-service">{service.title}</div>
                      <div className="booking-time booking-sub">
                        {service.category && `${service.category} · `}from {service.price} SEK
                        {label && <span className="badge badge--discount">{label}</span>}
                      </div>
                    </div>

                    <div className="booking-actions">
                      {editingId === service.id ? (
                        <div className="inline-form">
                          <select
                            aria-label="Discount type"
                            value={editType}
                            onChange={(e) => setEditType(e.target.value as DiscountType)}
                          >
                            <option value="">No discount</option>
                            <option value="percent">Percent (%)</option>
                            <option value="amount">Amount (SEK)</option>
                          </select>
                          {editType && (
                            <input
                              aria-label="Discount value"
                              type="number"
                              min={1}
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                            />
                          )}
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={saving}
                            onClick={() => saveDiscount(service.id)}
                          >
                            Save
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button className="btn btn-ghost btn-sm" onClick={() => startDiscountEdit(service)}>
                          {service.discountType ? "Edit discount" : "Add discount"}
                        </button>
                      )}

                      <div className="switch-wrap">
                        <span className={`switch-label ${on ? "switch-label--on" : ""}`}>
                          {on ? "Taking bookings" : "Not taking bookings"}
                        </span>
                        <button
                          role="switch"
                          aria-checked={on}
                          aria-label={`Toggle bookings for ${service.title}`}
                          className={`switch ${on ? "switch--on" : ""}`}
                          disabled={toggling === service.id}
                          onClick={() => toggleService(service)}
                        >
                          <span className="switch__knob" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <ConfirmProvider>
      <DashboardContent />
    </ConfirmProvider>
  );
}
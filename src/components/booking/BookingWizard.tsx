"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "@/styles/globals.css";
import SwishDeposit from "@/components/melroy/SwishDeposit";
import { finalPrice, depositFor, discountLabel } from "@/lib/pricing";
import ConsultationBanner from "@/components/booking/ConsultationBanner";
import ServiceList from "@/components/booking/ServiceList";
import { discountOf, type Service } from "@/lib/booking-types";
import { isConsultation, type ConsultationService } from "@/lib/consultation";
import { site } from "@/config/melroy";

/** Step the consultation banner jumps to: 1 = Date. Use 3 to land on "Your details" instead. */
const CONSULTATION_START_STEP = 1;

// ─── Types ────────────────────────────────────────────────────────────────────
type Slot = { start: string; label: string };

type BookingState = {
  service: Service | null;
  date: string;
  slot: Slot | null;
};

const STEPS = ["Service", "Date", "Time", "Your details"];
const WHATSAPP_NUMBER = "+46739958307";

// ─── Loader ───────────────────────────────────────────────────────────────────
function Loader({ text }: { text: string }) {
  return (
    <div className="loader">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}

// ─── Step 1: Service Selector ─────────────────────────────────────────────────
function ServiceSelector({ services, loading, error, onSelect }: {
  services: Service[];
  loading: boolean;
  error: string | null;
  onSelect: (service: Service) => void;
}) {
  if (loading) return <Loader text="Loading services..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const whatsappFor = (service: Service) =>
    `https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}?text=${encodeURIComponent(
      `Hi! I'm interested in booking ${service.title} but it shows as unavailable. Could you let me know your availability?`
    )}`;

  return (
    <div className="step-content">
      <h2 className="step-title">Choose a service</h2>
      <p className="step-subtitle">Pick a service to see times and book.</p>
      <ServiceList services={services} onSelect={onSelect} whatsappFor={whatsappFor} />
    </div>
  );
}

// ─── Step 3: Date Picker ──────────────────────────────────────────────────────
function DatePicker({ onSelect }: { onSelect: (date: string) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);

  const today = new Date();
  const startDate = new Date(today);

  if (monthOffset === 0) {
    startDate.setDate(today.getDate() + 1);
  } else {
    startDate.setMonth(today.getMonth() + monthOffset);
    startDate.setDate(1);
  }

  const days: { date: string; label: string; weekday: string }[] = [];
  for (let i = 0; days.length < 30; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    if (d.getDay() === 0) continue;
    const iso = d.toISOString().split("T")[0];
    days.push({
      date: iso,
      label: d.toLocaleDateString("en-SE", { day: "numeric", month: "short" }),
      weekday: d.toLocaleDateString("en-SE", { weekday: "short" }),
    });
  }

  const rows: typeof days[] = [];
  for (let i = 0; i < days.length; i += 6) rows.push(days.slice(i, i + 6));

  const monthLabel = new Date(
    today.getFullYear(),
    today.getMonth() + monthOffset,
    1
  ).toLocaleString("en-SE", { month: "long", year: "numeric" });

  return (
    <div className="step-content">
      <h2 className="step-title">Pick a date</h2>
      <p className="step-subtitle">Open Monday – Saturday, 09:00 – 18:00.</p>
      <div className="month-nav">
        <button className="btn-ghost-small" onClick={() => { setMonthOffset((o) => Math.max(0, o - 1)); setSelected(null); }} disabled={monthOffset === 0} aria-label="Previous month">← Prev</button>
        <span className="month-nav-label">{monthLabel}</span>
        <button className="btn-ghost-small" onClick={() => { setMonthOffset((o) => o + 1); setSelected(null); }} aria-label="Next month">Next →</button>
      </div>
      <div className="calendar-wrapper">
        {rows.map((row, ri) => (
          <div key={ri} className="calendar-row">
            {row.map(({ date, label, weekday }) => (
              <button key={date} className={`day-btn ${selected === date ? "selected" : ""}`} onClick={() => { setSelected(date); setTimeout(() => onSelect(date), 280); }}>
                <span className="day-weekday">{weekday}</span>
                <span className="day-label">{label}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="booking-notice">
        <p>📅 Appointments should only be booked two days in advance to ensure availability.</p>
        <p>💬 For impromptu bookings, <a href={`https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}`} style={{ color: "var(--gold)" }}>contact Mel directly</a> to confirm availability.</p>
      </div>
    </div>
  );
}

// ─── Step 4: Time Slot Picker ─────────────────────────────────────────────────
function TimeSlotPicker({ date, onSelect }: { date: string; onSelect: (slot: Slot) => void }) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/calendar/slots?date=${date}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then((d) => { setSlots(d.slots || []); setLoading(false); })
      .catch(() => { setError("Could not load times. Please try again."); setLoading(false); });
  }, [date]);

  if (loading) return <Loader text="Checking availability..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const formattedDate = new Date(date + "T12:00:00").toLocaleDateString("en-SE", {
    weekday: "long", day: "numeric", month: "long",
  });

  return (
    <div className="step-content">
      <h2 className="step-title">Pick a start time</h2>
      <p className="step-subtitle">{formattedDate} — end time determined by stylist on arrival.</p>
      {slots.length === 0 ? (
        <div className="no-slots">
          <span className="emoji">😔</span>
          <p>No times available. Go back and choose another date.</p>
        </div>
      ) : (
        <div className="slots-grid">
          {slots.map((slot) => (
            <button key={slot.start} className={`slot-btn ${selected === slot.start ? "selected" : ""}`} onClick={() => { setSelected(slot.start); setTimeout(() => onSelect(slot), 280); }}>
              {slot.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Step 5: Customer Form ────────────────────────────────────────────────────

function CustomerForm({ booking, onSuccess }: { booking: BookingState; onSuccess?: () => void }) {
  const router = useRouter(); // import { useRouter } from "next/navigation"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ reference: string; deposit: number } | null>(null);

  const listPrice = booking.service?.price || 0;
  const discount = discountOf(booking.service);
  const total = finalPrice(listPrice, discount);
  const discountSek = listPrice - total;
  const depositAmount = depositFor(total);
  // A consultation priced (or discounted) to 0 has nothing to pay: no Swish step.
  const isFree = total <= 0;

  const formattedDate = new Date(booking.date + "T12:00:00").toLocaleDateString("en-SE", {
    weekday: "long", day: "numeric", month: "long",
  });

  const submit = async () => {
    setError(null);
    if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter your name and a valid email.");
      return;
    }
    if (!booking.slot?.start || !booking.service) {
      setError("Booking details are missing. Please go back and choose again.");
      return;
    }
    setLoading(true);
    try {
      const notesText = [phone.trim() && `Phone: ${phone.trim()}`, notes.trim()].filter(Boolean).join(" · ");

      // Free booking: confirmed straight away, no deposit and no Swish.
      if (isFree) {
        const res = await fetch("/api/booking/free", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerName: name.trim(),
            customerEmail: email.trim(),
            startTime: booking.slot.start,
            notes: notesText,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) throw new Error(data?.error || "Could not book the consultation");
        onSuccess?.();
        router.push("/booking/success?free=1");
        return;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          customerEmail: email.trim(),
          serviceId: booking.service.id,
          startTime: booking.slot.start,
          notes: notesText,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Could not save your booking");
      setResult({ reference: data.reference, deposit: data.deposit });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Swish. The deposit shown here is the one the server calculated.
  if (result) {
    return (
      <div className="step-content">
        <SwishDeposit
          serviceTitle={booking.service?.title ?? ""}
          deposit={result.deposit}
          whenLabel={formattedDate}
          timeLabel={booking.slot?.label ?? ""}
          reference={result.reference}
        />
        <button
          className="btn btn-primary"
          onClick={() => { onSuccess?.(); router.push(`/booking/success?ref=${result.reference}`); }}
        >
          I've paid — finish booking
        </button>
        <p className="step-subtitle">Your time is reserved. We confirm your booking by email once we see your Swish.</p>
      </div>
    );
  }

  // Step 1: details
  return (
    <div className="step-content">
      <h2 className="step-title">Your details</h2>
      <p className="step-subtitle">
        {isFree
          ? "No payment needed. We will email your confirmation."
          : "You will pay a 20% deposit with Swish to confirm your booking."}
      </p>

      <div className="booking-summary">
        <div className="summary-row"><span>Service</span><strong>{booking.service?.title}</strong></div>
        <div className="summary-row"><span>Date</span><strong>{formattedDate}</strong></div>
        <div className="summary-row"><span>Start time</span><strong>{booking.slot?.label}</strong></div>
        {discountSek > 0 && (
          <>
            <div className="summary-row"><span>Price</span><strong>{listPrice} SEK</strong></div>
            <div className="summary-row">
              <span>Offer ({discountLabel(discount)})</span>
              <strong className="summary-discount">−{discountSek} SEK</strong>
            </div>
          </>
        )}
        {isFree ? (
          <div className="summary-row"><span>Total</span><strong>Free</strong></div>
        ) : (
          <>
            <div className="summary-row"><span>Total</span><strong>{total} SEK</strong></div>
            <div className="summary-row">
              <span>Deposit due now (20%)</span>
              <strong className="summary-deposit">{depositAmount} SEK</strong>
            </div>
          </>
        )}
      </div>

      <div className="form-fields">
        <div className="field">
          <label htmlFor="cf-name">Full name *</label>
          <input id="cf-name" type="text" autoComplete="name" placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email *</label>
          <input id="cf-email" type="email" autoComplete="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cf-phone">Phone number</label>
          <input id="cf-phone" type="tel" autoComplete="tel" placeholder="070 000 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cf-notes">Notes for your stylist</label>
          <textarea id="cf-notes" rows={3} placeholder="e.g. shoulder-length hair, high density, preferred style..." value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      <button className="btn btn-primary" onClick={submit} disabled={loading}>
        {loading
          ? "Saving..."
          : isFree
            ? "Confirm free consultation →"
            : `Continue to Swish — ${depositAmount} SEK deposit →`}
      </button>
    </div>
  );
}


// ─── Main Wizard ──────────────────────────────────────────────────────────────
export default function BookingWizard() {
  const [step, setStep] = useState(0);
  const [booking, setBooking] = useState<BookingState>({ service: null, date: "", slot: null });
  const update = (data: Partial<BookingState>) => setBooking((b) => ({ ...b, ...data }));
  const totalSteps = STEPS.length;

  // Services are loaded once here: the consultation banner and the service list share them.
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/services", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { setServices(d.services || []); setServicesLoading(false); })
      .catch(() => { setServicesError("Could not load services. Please refresh."); setServicesLoading(false); });
  }, []);

  // Skip the service list: go straight to choosing a date (then time and details).
  const startConsultation = (consultation: ConsultationService) => {
    update({ service: consultation, date: "", slot: null });
    setStep(CONSULTATION_START_STEP);
  };
  // Only useful while still choosing what to book, and not once the consultation itself is picked.
  const showConsultationBanner = step <= 1 && booking.service?.slug !== site.consultation.slug;
  const listedServices = services.filter((service) => !isConsultation(service));
  const formattedSelectedDate = booking.date
    ? new Date(booking.date + "T12:00:00").toLocaleDateString("en-SE", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : null;
  const canRestart = booking.service || booking.date || booking.slot;
  return (
    <div className="page-shell">
      <Link href="/" className="nav-logo">
        <em>Melroy</em> Beauty Salon
      </Link>
      <div className="booking-notice" style={{ marginBottom: "0.75rem" }}>
        <p>
          Step {step + 1} of {totalSteps}: <strong>{STEPS[step]}</strong>
        </p>
        {canRestart ? (
          <button
            className="btn-inline"
            style={{ background: "none", border: "none", padding: 0, marginTop: "0.25rem" }}
            onClick={() => {
              setBooking({ service: null, date: "", slot: null });
              setStep(0);
            }}
          >
            Start over
          </button>
        ) : null}
      </div>

      <div className="progress-bar">
        {STEPS.map((_, i) => <div key={i} className={`progress-seg ${i <= step ? "active" : ""}`} />)}
      </div>
      <div className="progress-labels">
        {STEPS.map((label, i) => (
          <div key={label} className={`progress-lbl ${i === step ? "active" : ""}`}>{label}</div>
        ))}
      </div>
      <div className="card">
        {showConsultationBanner && <ConsultationBanner services={services} onBook={startConsultation} />}
        {(booking.service || booking.date || booking.slot) && (
          <div className="booking-summary" style={{ marginBottom: "1rem" }}>
            {booking.service && (
              <div className="summary-row">
                <span>Service</span>
                <strong>{booking.service.title}</strong>
              </div>
            )}
            {formattedSelectedDate && (
              <div className="summary-row">
                <span>Date</span>
                <strong>{formattedSelectedDate}</strong>
              </div>
            )}
            {booking.slot?.label && (
              <div className="summary-row">
                <span>Time</span>
                <strong>{booking.slot.label}</strong>
              </div>
            )}
          </div>
        )}
        {step > 0 && (
          <button className="back-btn" onClick={() => setStep((s) => s - 1)}>← Back</button>
        )}
        {step === 0 ? (
          <ServiceSelector
            services={listedServices}
            loading={servicesLoading}
            error={servicesError}
            onSelect={(service) => { update({ service }); setStep(1); }}
          />
        ) : step === 1 ? (
          <DatePicker onSelect={(date) => { update({ date }); setStep(2); }} />
        ) : step === 2 ? (
          <TimeSlotPicker date={booking.date} onSelect={(slot) => { update({ slot }); setStep(3); }} />
        ) : (
          <CustomerForm booking={booking} onSuccess={() => {}} />
        )}
      </div>
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { site } from "@/config/melroy";
import { getAvailableSlots, createCalendarBooking } from "@/lib/google-calendar";
import { sendBookingConfirmation } from "@/lib/email";
import { generateCancelToken } from "@/lib/cancel-token";
import { priceAfterDiscount, type ConsultationService } from "@/lib/consultation";

/**
 * Books a consultation that costs nothing (no Stripe payment).
 * Because nothing is charged, every check happens here on the server:
 * the price is looked up again, the time must be a genuinely open slot,
 * and the number of requests per visitor is limited.
 */

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; reset: number }>();

function limited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  let body: { customerName?: unknown; customerEmail?: unknown; startTime?: unknown; notes?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const customerName = String(body.customerName ?? "").trim();
  const customerEmail = String(body.customerEmail ?? "").trim();
  const notes = String(body.notes ?? "").trim().slice(0, 500);
  const startTime = String(body.startTime ?? "");
  const start = new Date(startTime);

  if (!customerName || customerName.length > 100 || !EMAIL.test(customerEmail) || customerEmail.length > 254) {
    return NextResponse.json({ error: "Please enter your name and a valid email address." }, { status: 400 });
  }
  if (Number.isNaN(start.getTime()) || start.getTime() <= Date.now()) {
    return NextResponse.json({ error: "Please choose a time in the future." }, { status: 400 });
  }

  try {
    // 1. Re-check the price on the server: only a consultation that is really free may skip payment.
    const servicesRes = await fetch(new URL("/api/services", req.url), { cache: "no-store" });
    const { services = [] } = (await servicesRes.json()) as { services?: ConsultationService[] };
    const consultation = services.find((s) => s.slug === site.consultation.slug);
    if (!consultation || consultation.available === false) {
      return NextResponse.json({ error: "Consultations are not available right now." }, { status: 409 });
    }
    if (priceAfterDiscount(consultation).final > 0) {
      return NextResponse.json({ error: "This consultation requires a payment." }, { status: 402 });
    }

    // 2. The time must be one of the open slots for that day (Stockholm time).
    const day = start.toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" });
    const open = (await getAvailableSlots(day)) as { start: string }[];
    if (!open.some((slot) => new Date(slot.start).getTime() === start.getTime())) {
      return NextResponse.json({ error: "That time is no longer available. Please pick another." }, { status: 409 });
    }

    // 3. Create the calendar event (blocks only the consultation length).
    const event = await createCalendarBooking({
      customerName,
      customerEmail,
      service: consultation.title,
      startTime: start.toISOString(),
      notes,
      durationMinutes: site.consultation.minutes,
    });

    // 4. Confirmation email with a cancel link that works until the appointment starts.
    let emailSent = true;
    try {
      const cancelToken = await generateCancelToken(
        { eventId: event.id!, email: customerEmail, paymentIntentId: "" },
        { expiresAt: start }
      );
      await sendBookingConfirmation({
        customerName,
        customerEmail,
        service: consultation.title,
        startTime: start.toISOString(),
        notes,
        depositPaid: 0,
        cancelToken,
      });
    } catch (error) {
      emailSent = false;
      console.error("[FREE BOOKING] confirmation email failed:", error);
    }

    return NextResponse.json({ success: true, emailSent });
  } catch (error) {
    console.error("[FREE BOOKING] failed:", error);
    return NextResponse.json({ error: "Could not book the consultation. Please try again." }, { status: 500 });
  }
}

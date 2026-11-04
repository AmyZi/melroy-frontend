import { NextRequest, NextResponse } from "next/server";
import { calendar, confirmPendingBooking } from "@/lib/google-calendar";
import { generateCancelToken } from "@/lib/cancel-token";
import { sendBookingConfirmation } from "@/lib/email";
import { isAdmin } from "@/lib/admin-auth";

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export async function GET(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  try {
    const threeMonthsLater = new Date();
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);

    const { data } = await calendar.events.list({
      calendarId: process.env.GOOGLE_CALENDAR_ID!,
      timeMin: new Date().toISOString(),
      timeMax: threeMonthsLater.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    });

    const bookings = (data.items || []).map((event) => {
      const p = event.extendedProperties?.private;
      return {
        id: event.id,
        title: event.summary,
        description: event.description,
        start: event.start?.dateTime,
        end: event.end?.dateTime,
        status: event.status,
        htmlLink: event.htmlLink,
        pending: p?.status === "pending",
        reference: p?.reference,
        deposit: p?.deposit ? Number(p.deposit) : undefined,
      };
    });

    return NextResponse.json({ bookings });
  } catch (err: any) {
    console.error("[ADMIN BOOKINGS ERROR]", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

/** Confirm a pending booking after the Swish deposit has been seen */
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Event ID required" }, { status: 400 });

  try {
    const result = await confirmPendingBooking(id);
    if (!result) {
      return NextResponse.json({ error: "Booking is not pending" }, { status: 409 });
    }
    const { event, props } = result;

    // The booking is confirmed at this point. If the email fails, tell the admin.
    let emailSent = true;
    try {
      const cancelToken = await generateCancelToken({
        eventId: id,
        email: props.customerEmail,
      });
      await sendBookingConfirmation({
        customerName: props.customerName,
        customerEmail: props.customerEmail,
        service: props.service,
        startTime: event.start!.dateTime!,
        notes: props.notes || undefined,
        depositPaid: Number(props.deposit),
        cancelToken,
        notifySalon: false,
      });
    } catch (err) {
      console.error("[ADMIN CONFIRM] email failed:", err);
      emailSent = false;
    }

    return NextResponse.json({ success: true, emailSent });
  } catch (err: any) {
    console.error("[ADMIN CONFIRM ERROR]", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const eventId = new URL(req.url).searchParams.get("id");
  if (!eventId) return NextResponse.json({ error: "Event ID required" }, { status: 400 });

  try {
    await calendar.events.delete({
      calendarId: process.env.GOOGLE_CALENDAR_ID!,
      eventId,
    });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[ADMIN DELETE ERROR]", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
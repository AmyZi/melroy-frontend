import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPendingBooking } from "@/lib/google-calendar";
import { sendPendingAlert } from "@/lib/email";
import { getServiceById } from "@/lib/service-pricing";
import { depositFor, finalPrice } from "@/lib/pricing";

const Schema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  serviceId: z.string().regex(/^\d+$/),
  sizeLabel: z.string().optional(),
  startTime: z.string().datetime({ offset: true }),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
const parsed = Schema.safeParse(body);

if (!parsed.success) {
  const issue = parsed.error.issues[0];
  // log field names and types only, so no customer details end up in the logs
  console.error(
    "[BOOKING] invalid payload:",
    Object.fromEntries(Object.entries(body ?? {}).map(([k, v]) => [k, typeof v])),
    parsed.error.issues
  );
  return NextResponse.json(
    { error: `Invalid payload: ${issue.path.join(".") || "body"} (${issue.message})` },
    { status: 400 }
  );
}
  const d = parsed.data;

  // Price always comes from WordPress, never from the browser
  const service = await getServiceById(d.serviceId);
  if (!service) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  if (!service.available) {
    return NextResponse.json({ error: "This service is not taking bookings right now" }, { status: 409 });
  }

  let listPrice = service.price;
  let name = service.title;
  if (service.sizes.length > 0) {
    const size = service.sizes.find((s) => s.label === d.sizeLabel);
    if (!size) return NextResponse.json({ error: "Please choose a size" }, { status: 400 });
    listPrice = size.price;
    name = `${service.title} (${size.label})`;
  }

  const total = finalPrice(listPrice, service.discount);
  if (total < 1) {
    return NextResponse.json({ error: "This price can't be booked online. Please contact us." }, { status: 400 });
  }
  const discount = listPrice - total;
  const deposit = depositFor(total);
  const reference = crypto.randomUUID().slice(0, 5).toUpperCase();

  try {
    await createPendingBooking({
      customerName: d.customerName,
      customerEmail: d.customerEmail,
      service: name,
      listPrice,
      discount,
      servicePrice: total,
      startTime: d.startTime,
      notes: d.notes,
      reference,
    });
  } catch (err) {
    console.error("[BOOKING] calendar failed:", err);
    return NextResponse.json({ error: "Could not save your booking" }, { status: 500 });
  }

  try {
    await sendPendingAlert({
      reference,
      customerName: d.customerName,
      service: name,
      startTime: d.startTime,
      deposit,
    });
  } catch (err) {
    console.error("[BOOKING] alert email failed:", err); // booking is saved, don't fail
  }

  return NextResponse.json({ reference, total, deposit, discount });
}
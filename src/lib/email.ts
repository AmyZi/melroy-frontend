import nodemailer from "nodemailer";

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// Customer-provided text goes into HTML emails, so escape it
function escapeHtml(value: string = "") {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatStockholm(iso: string) {
  return new Date(iso).toLocaleString("en-SE", {
    weekday: "long", day: "numeric", month: "long",
    hour: "2-digit", minute: "2-digit",
    timeZone: "Europe/Stockholm",
  });
}

/* ======================================================
   Sent when the salonist confirms the deposit in admin
   (also still works for the old Stripe flow)
====================================================== */
export async function sendBookingConfirmation(booking: {
  customerName: string;
  customerEmail: string;
  service: string;
  startTime: string;
  notes?: string;
  depositPaid?: number;
  cancelToken?: string;
  notifySalon?: boolean; // default true; pass false when confirming from admin
}) {
  const transporter = createTransporter();

  const formattedTime = formatStockholm(booking.startTime);

  const name = escapeHtml(booking.customerName);
  const service = escapeHtml(booking.service);
  const notes = booking.notes ? escapeHtml(booking.notes) : "";

  const cancelUrl = booking.cancelToken
    ? `${process.env.NEXT_PUBLIC_SITE_URL}/cancel?token=${booking.cancelToken}`
    : null;

  // Email to customer
  await transporter.sendMail({
    from: `"Melroy Beauty Salon" <${process.env.SMTP_USER}>`,
    to: booking.customerEmail,
    subject: `Booking confirmed – ${booking.service}`,
    html: `
      <div style="font-family:Georgia,serif;max-width:520px;margin:0 auto;padding:2rem;color:#1a1a1a;">
        <h1 style="font-size:1.75rem;color:#c9a96e;margin-bottom:0.25rem;">Melroy Beauty Salon</h1>
        <p style="color:#888;font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:2rem;">Booking Confirmation</p>

        <p>Hi ${name},</p>
        <p style="margin-top:0.5rem;">Your deposit has been received and your booking is confirmed. Here are your details:</p>

        <div style="background:#f9f6f0;border-left:3px solid #c9a96e;padding:1.25rem 1.5rem;margin:1.5rem 0;border-radius:4px;">
          <table style="width:100%;font-size:0.9rem;border-collapse:collapse;">
            <tr><td style="color:#888;padding:0.3rem 0;width:40%;">Service</td><td><strong>${service}</strong></td></tr>
            <tr><td style="color:#888;padding:0.3rem 0;">Date & Time</td><td><strong>${formattedTime}</strong></td></tr>
            ${booking.depositPaid ? `<tr><td style="color:#888;padding:0.3rem 0;">Deposit paid</td><td><strong>${booking.depositPaid} SEK</strong></td></tr>` : ""}
            ${notes ? `<tr><td style="color:#888;padding:0.3rem 0;">Notes</td><td>${notes}</td></tr>` : ""}
          </table>
        </div>

        <p style="color:#666;font-size:0.875rem;">
          End time will be confirmed by your stylist on arrival based on hair length and density.
          The remaining balance is paid at the salon.
        </p>

        ${cancelUrl ? `
        <div style="margin-top:1.5rem;padding:1rem;background:#fff8f0;border:1px solid #f0e0c0;border-radius:4px;">
          <p style="font-size:0.85rem;color:#666;margin-bottom:0.75rem;">
            Need to cancel? You can cancel up to 48 hours before your appointment for a full deposit refund.
          </p>
          <a href="${cancelUrl}"
            style="display:inline-block;background:#c9a96e;color:#fff;padding:0.6rem 1.25rem;border-radius:4px;text-decoration:none;font-size:0.85rem;font-family:sans-serif;">
            Cancel this booking
          </a>
        </div>` : ""}

        <p style="margin-top:2rem;">See you soon!<br/><strong>Melroy Beauty Salon</strong></p>
        <hr style="border:none;border-top:1px solid #eee;margin:2rem 0;"/>
        <p style="font-size:0.75rem;color:#aaa;">Melroy Beauty Salon · Gothenburg, Sweden</p>
      </div>
    `,
  });

  // Internal notification (skipped when confirming from admin)
  if (booking.notifySalon !== false) {
    await transporter.sendMail({
      from: `"Melroy Beauty Salon" <${process.env.SMTP_USER}>`,
      to: process.env.SALON_EMAIL || process.env.SMTP_USER!,
      subject: `New booking – ${booking.service} – ${booking.customerName}`,
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:1.5rem;">
          <h2 style="color:#c9a96e;">New Booking</h2>
          <table style="width:100%;font-size:0.9rem;border-collapse:collapse;">
            <tr><td style="padding:0.4rem 0;color:#666;">Customer</td><td><strong>${name}</strong></td></tr>
            <tr><td style="padding:0.4rem 0;color:#666;">Email</td><td>${escapeHtml(booking.customerEmail)}</td></tr>
            <tr><td style="padding:0.4rem 0;color:#666;">Service</td><td>${service}</td></tr>
            <tr><td style="padding:0.4rem 0;color:#666;">Time</td><td>${formattedTime}</td></tr>
            ${booking.depositPaid ? `<tr><td style="padding:0.4rem 0;color:#666;">Deposit</td><td>${booking.depositPaid} SEK</td></tr>` : ""}
            ${notes ? `<tr><td style="padding:0.4rem 0;color:#666;">Notes</td><td>${notes}</td></tr>` : ""}
          </table>
        </div>
      `,
    });
  }
}

/* ======================================================
   Sent to the salon when a customer submits a pending
   booking, so the Swish can be matched and confirmed
====================================================== */
export async function sendPendingAlert(b: {
  reference: string;
  customerName: string;
  service: string;
  startTime: string;
  deposit: number;
}) {
  const transporter = createTransporter();
  const when = formatStockholm(b.startTime);

  await transporter.sendMail({
    from: `"Melroy Beauty Salon" <${process.env.SMTP_USER}>`,
    to: process.env.SALON_EMAIL || process.env.SMTP_USER!,
    subject: `Pending #${b.reference} – ${b.service} – ${b.customerName}`,
    text:
      `${b.customerName} wants ${b.service} on ${when}.\n\n` +
      `Look for a Swish of ${b.deposit} SEK with #${b.reference} in the message, ` +
      `then confirm it in admin:\n` +
      `${process.env.NEXT_PUBLIC_SITE_URL}/admin/dashboard`,
  });
}
export async function sendPasswordReset(opts: { to: string; resetUrl: string }) {
  await createTransporter().sendMail({
    from: `"Admin" <${process.env.SMTP_USER}>`,
    to: opts.to,
    subject: "Reset your admin password",
    text:
      `Someone asked to reset the admin password.\n\n` +
      `Set a new password here (valid for 30 minutes, works once):\n${opts.resetUrl}\n\n` +
      `If this wasn't you, ignore this email. Your password has not changed.`,
  });
}
import { NextRequest } from "next/server";

const SWISH_QR_URL = "https://mpc.getswish.net/qrg-swish/api/v1/prefilled";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const amount = Number(p.get("amount")); // the deposit, already calculated
  const message = (p.get("message") ?? "").slice(0, 50);
  const payee = (process.env.SWISH_PAYEE_NUMBER ?? "").replace(/\D/g, "");

  if (!payee) {
    return Response.json({ error: "SWISH_PAYEE_NUMBER is not set" }, { status: 500 });
  }
  if (!Number.isFinite(amount) || amount < 1) {
    return Response.json({ error: "Invalid amount" }, { status: 400 });
  }

  const res = await fetch(SWISH_QR_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      format: "png",
      size: 300,
      payee: { value: payee, editable: false },
      amount: { value: amount, editable: false },
      message: { value: message, editable: false },
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    console.error("[SWISH QR]", res.status, detail);
    return Response.json({ error: "Swish QR failed", status: res.status, detail }, { status: 502 });
  }

  return new Response(await res.arrayBuffer(), {
    headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
  });
}
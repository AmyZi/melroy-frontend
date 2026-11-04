import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";
import { fingerprint, getEffectiveHash, safeEqual } from "@/lib/admin-password";
import { sendPasswordReset } from "@/lib/email";

export const runtime = "nodejs";

// Same answer whether or not the username exists
const REPLY = {
  ok: true,
  message: "If that username exists, a reset link has been sent to the salon email.",
};

export async function POST(req: NextRequest) {
  const { username } = await req.json().catch(() => ({}));

  const expectedUser = process.env.ADMIN_USERNAME;
  const to = process.env.ADMIN_RESET_EMAIL || process.env.SALON_EMAIL;
  const secret = process.env.RESET_TOKEN_SECRET;

  if (!expectedUser || !to || !secret) {
    console.error("[FORGOT] Missing ADMIN_USERNAME, ADMIN_RESET_EMAIL/SALON_EMAIL or RESET_TOKEN_SECRET");
    return NextResponse.json(REPLY);
  }

  if (typeof username === "string" && safeEqual(Buffer.from(username), Buffer.from(expectedUser))) {
    try {
      const token = await new SignJWT({ fp: fingerprint(await getEffectiveHash()) })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject("admin-password-reset")
        .setIssuedAt()
        .setExpirationTime("30m")
        .sign(new TextEncoder().encode(secret));

      await sendPasswordReset({
        to,
        resetUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${token}`,
      });
    } catch (err) {
      console.error("[FORGOT] failed:", err);
    }
  }

  return NextResponse.json(REPLY);
}
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { fingerprint, getEffectiveHash, hashPassword, saveHash } from "@/lib/admin-password";

export const runtime = "nodejs";

const INVALID = "This link is invalid or has expired. Request a new one.";

export async function POST(req: NextRequest) {
  const { token, password } = await req.json().catch(() => ({}));

  if (typeof token !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Missing token or password" }, { status: 400 });
  }
  if (password.length < 12) {
    return NextResponse.json({ error: "Password must be at least 12 characters." }, { status: 400 });
  }

  const secret = process.env.RESET_TOKEN_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Reset is not configured" }, { status: 500 });
  }

  let payload;
  try {
    ({ payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      subject: "admin-password-reset",
    }));
  } catch {
    return NextResponse.json({ error: INVALID }, { status: 400 });
  }

  try {
    // Link only works while the password is unchanged, so it is single-use
    if (payload.fp !== fingerprint(await getEffectiveHash())) {
      return NextResponse.json({ error: INVALID }, { status: 400 });
    }
    await saveHash(hashPassword(password));
  } catch (err) {
    console.error("[RESET] failed:", err);
    return NextResponse.json({ error: "Could not change the password. Try again shortly." }, { status: 503 });
  }

  return NextResponse.json({ success: true });
}
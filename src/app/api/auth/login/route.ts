import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";
import { getEffectiveHash, safeEqual, verifyPassword } from "@/lib/admin-password";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json().catch(() => ({}));

  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Username and password required" }, { status: 400 });
  }

  const expectedUser = process.env.ADMIN_USERNAME;
  const jwtSecret = process.env.JWT_SECRET;
  if (!expectedUser || !jwtSecret) {
    console.error("[AUTH] Missing ADMIN_USERNAME or JWT_SECRET");
    return NextResponse.json({ error: "Login is not configured" }, { status: 500 });
  }

  let storedHash: string;
  try {
    storedHash = await getEffectiveHash();
  } catch (err) {
    console.error("[AUTH] Could not read password:", err);
    return NextResponse.json({ error: "Login is temporarily unavailable. Try again shortly." }, { status: 503 });
  }

  const userOk = safeEqual(Buffer.from(username), Buffer.from(expectedUser));
  const passOk = verifyPassword(password, storedHash);

  if (!userOk || !passOk) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = await new SignJWT({ username, role: "salon_owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("8h")
    .sign(new TextEncoder().encode(jwtSecret));

  const response = NextResponse.json({ success: true });
  response.cookies.set("admin_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
  return response;
}
import { SignJWT, jwtVerify } from "jose";

type CancelPayload = {
  eventId: string;
  email: string;
  paymentIntentId?: string; // only present for old Stripe bookings
};

// Read lazily so a missing secret fails the request, not the build
function getSecret() {
  const value = process.env.CANCEL_TOKEN_SECRET;
  if (!value) throw new Error("CANCEL_TOKEN_SECRET is not set");
  return new TextEncoder().encode(value);
}

export async function generateCancelToken(payload: CancelPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d") // Cancel link valid for 7 days
    .setIssuedAt()
    .sign(getSecret());
}

export async function verifyCancelToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as CancelPayload;
  } catch {
    return null;
  }
}
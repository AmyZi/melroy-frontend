import { SignJWT, jwtVerify } from "jose";

/**
 * Cancel-link tokens (the ?token=… in the confirmation email).
 *
 * - The secret has NO fallback: if CANCEL_TOKEN_SECRET is missing or short, token
 *   creation fails loudly instead of silently using a guessable default.
 * - Tokens are bound to this salon (issuer) and to this purpose (audience), so a
 *   token from another site, or one signed for something else, is rejected.
 * - By default a token stops working at the appointment time (see `expiresAt`).
 */
const ISSUER = "melroy-beauty-salon";
const AUDIENCE = "cancel-booking";
const FALLBACK_TTL = "7d";

function getSecret(): Uint8Array {
  const value = process.env.CANCEL_TOKEN_SECRET;
  if (!value || value.length < 32) {
    throw new Error("CANCEL_TOKEN_SECRET must be set to a random string of at least 32 characters");
  }
  return new TextEncoder().encode(value);
}

type CancelPayload = {
  eventId: string;
  email: string;
  /** Stripe payments only. Swish (manual) bookings have none, so no automatic refund. */
  paymentIntentId?: string;
};

export async function generateCancelToken(payload: CancelPayload, options: { expiresAt?: Date } = {}) {
  const { expiresAt } = options;
  const validDate = expiresAt && !Number.isNaN(expiresAt.getTime()) && expiresAt.getTime() > Date.now();

  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    // Valid until the appointment starts; falls back to 7 days if no usable date is given.
    .setExpirationTime(validDate ? Math.floor(expiresAt.getTime() / 1000) : FALLBACK_TTL)
    .sign(getSecret());
}

export type TokenCheck =
  | { status: "valid"; payload: CancelPayload }
  | { status: "expired" | "invalid" | "misconfigured"; detail: string };

/** Like verifyCancelToken, but says WHY a token was refused (for logs and clearer messages). */
export async function inspectCancelToken(token: string): Promise<TokenCheck> {
  let secret: Uint8Array;
  try {
    secret = getSecret();
  } catch (error) {
    return { status: "misconfigured", detail: (error as Error).message };
  }

  try {
    const { payload } = await jwtVerify(token, secret, {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    return { status: "valid", payload: payload as unknown as CancelPayload };
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (code === "ERR_JWT_EXPIRED") {
      return { status: "expired", detail: "the link is past the appointment time (or its 7-day fallback)" };
    }
    if (code === "ERR_JWT_CLAIM_VALIDATION_FAILED") {
      return { status: "invalid", detail: "issuer/audience missing or wrong: token was made before this update" };
    }
    if (code === "ERR_JWS_SIGNATURE_VERIFICATION_FAILED") {
      return { status: "invalid", detail: "signature mismatch: token was signed with a different CANCEL_TOKEN_SECRET" };
    }
    return { status: "invalid", detail: `malformed token (${code || "unknown"})` };
  }
}

export async function verifyCancelToken(token: string): Promise<CancelPayload | null> {
  const result = await inspectCancelToken(token);
  if (result.status === "valid") return result.payload;
  console.error(`[CANCEL TOKEN] ${result.status}: ${result.detail}`);
  return null;
}

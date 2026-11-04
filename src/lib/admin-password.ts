import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const wpUrl = () => process.env.NEXT_PUBLIC_WP_URL;
const endpoint = () => `${wpUrl()}/wp-json/braids/v1/admin-password`;
const authHeader = () =>
  "Basic " +
  Buffer.from(
    `${process.env.WP_ADMIN_USER || "admin"}:${process.env.WP_ADMIN_APP_PASSWORD || ""}`
  ).toString("base64");

export function safeEqual(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  return safeEqual(scryptSync(password, salt, expected.length), expected);
}

/** Short id of the current hash. Reset tokens carry it, so they die once the password changes. */
export function fingerprint(hash: string) {
  return createHash("sha256").update(hash).digest("hex").slice(0, 16);
}

/** WordPress copy first (set by a reset), then the env hash. Throws if WordPress is unreachable. */
export async function getEffectiveHash(): Promise<string> {
  const res = await fetch(endpoint(), {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });

  // 404 = endpoint not deployed yet, so nothing custom has been saved
  if (res.ok) {
    const { hash } = await res.json();
    if (hash) return hash as string;
  } else if (res.status !== 404) {
    throw new Error(`WordPress responded ${res.status}`);
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (!envHash) throw new Error("No admin password configured");
  return envHash;
}

export async function saveHash(hash: string) {
  const res = await fetch(endpoint(), {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    body: JSON.stringify({ hash }),
  });
  if (!res.ok) throw new Error(`Could not save password (${res.status})`);
}
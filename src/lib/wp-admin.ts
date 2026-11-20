/** Server-side fetch to the WordPress REST API, authenticated with the app password. */
export function wpFetch(path: string, init: RequestInit = {}) {
  const user = process.env.WP_ADMIN_USER || "admin";
  const pass = process.env.WP_ADMIN_APP_PASSWORD || "";
  return fetch(`${process.env.NEXT_PUBLIC_WP_URL}/wp-json${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init.headers ?? {}),
      Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
      "Content-Type": "application/json",
    },
  });
}
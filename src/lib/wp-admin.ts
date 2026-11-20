import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

/** Shared helpers for the admin API routes that write to WordPress. */

/** Returns an error response unless the request carries a valid admin cookie. */
export async function adminGuard(req: NextRequest): Promise<NextResponse | null> {
  const token = req.cookies.get("admin_token")?.value;
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET!));
    return null;
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }
}

type WpResult = { ok: true; data: any } | { ok: false; response: NextResponse };

/** Calls the WordPress REST API as the admin user and turns every failure into a clear JSON error. */
export async function wpRequest(path: string, init: { method: string; body?: unknown }): Promise<WpResult> {
  const url = process.env.NEXT_PUBLIC_WP_URL;
  const user = process.env.WP_ADMIN_USER;
  const pass = process.env.WP_ADMIN_APP_PASSWORD;
  if (!url || !user || !pass) {
    console.error("[WP] missing NEXT_PUBLIC_WP_URL, WP_ADMIN_USER or WP_ADMIN_APP_PASSWORD");
    return fail("The CMS connection is not configured on the server.", 500);
  }

  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}${path}`, {
      method: init.method,
      headers: {
        Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
        "Content-Type": "application/json",
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    console.error("[WP] could not reach the CMS:", url, error);
    return fail("Could not reach the CMS. Check NEXT_PUBLIC_WP_URL and that the CMS is running.", 502);
  }

  if (!res.ok) {
    const text = await res.text();
    let message = "";
    try {
      message = JSON.parse(text).message ?? "";
    } catch {
      /* not JSON (an HTML error page from Railway or Cloudflare) */
    }
    console.error(`[WP] ${init.method} ${path} -> ${res.status}: ${message || text.slice(0, 300)}`);
    return fail(explain(res.status, message), 502, message || undefined);
  }

  return { ok: true, data: await res.json() };
}

function fail(error: string, status: number, detail?: string): WpResult {
  return { ok: false, response: NextResponse.json(detail ? { error, detail } : { error }, { status }) };
}

function explain(status: number, message: string): string {
  if (status === 401 || status === 403) {
    return "The CMS rejected the admin login. Check WP_ADMIN_USER and WP_ADMIN_APP_PASSWORD, and that the user can edit services.";
  }
  if (status === 404) return "The CMS has no 'service' content type. Activate the plugin that registers it.";
  if (status === 400 && message) {
    // WordPress names the offending field, e.g. "meta[info] is not a valid property of Object."
    return `The CMS rejected a field: ${message} Register that field in the service plugin.`;
  }
  if (status >= 500) return "The CMS is down or not responding. Check the Railway service.";
  return `The CMS answered with status ${status}.`;
}

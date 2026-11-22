import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin-auth";
import { wpFetch } from "@/lib/wp-admin";

/**
 * Admin writes for services: create (POST), change discount (PATCH), remove (DELETE).
 * The public list lives in /api/services. Field names are the WordPress meta keys registered
 * in the service plugin: price, category, available, hours_note, info, discount_type, discount_value.
 */

const discountShape = {
  discountType: z.enum(["", "percent", "amount"]).default(""),
  discountValue: z.number().int().min(0).default(0),
};

function checkDiscount(type: string, value: number): string | null {
  if (!type) return null;
  if (value < 1) return "Enter a discount value, or choose No discount.";
  if (type === "percent" && value > 90) return "A percentage discount can be at most 90%.";
  return null;
}

const CreateSchema = z.object({
  title: z.string().trim().min(2).max(80),
  category: z.string().trim().max(40).default(""), //       the dropdown group, e.g. "Dreadlocs"
  price: z.number().int().min(0).default(0), //            0 is allowed (a free consultation)
  hoursNote: z.string().trim().max(200).default(""), //      "Duration", shown under the price
  info: z.string().trim().max(300).default(""), //           shown under the (i)
  available: z.boolean().default(true),
  ...discountShape,
});

const PatchSchema = z.object({ id: z.string().regex(/^\d+$/), ...discountShape });

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

function firstIssue(error: z.ZodError) {
  const i = error.issues[0];
  return `${i.path.join(".") || "request"}: ${i.message}`;
}

/** wpFetch silently falls back to the user "admin" and an empty password, so check first. */
function cmsNotConfigured(): NextResponse | null {
  if (process.env.NEXT_PUBLIC_WP_URL && process.env.WP_ADMIN_APP_PASSWORD) return null;
  console.error("[ADMIN SERVICES] missing NEXT_PUBLIC_WP_URL or WP_ADMIN_APP_PASSWORD");
  return NextResponse.json({ error: "The CMS connection is not configured on the server." }, { status: 500 });
}

/** Turns a failed WordPress response into a message that says what to fix. */
async function cmsError(res: Response, what: string): Promise<NextResponse> {
  const text = await res.text();
  let message = "";
  try {
    message = JSON.parse(text).message ?? "";
  } catch {
    /* not JSON: an HTML error page from Railway or Cloudflare */
  }
  console.error(`[ADMIN SERVICES] ${what} failed:`, res.status, message || text.slice(0, 300));

  if (res.status === 400 && message) {
    // WordPress names the offending field, e.g. "meta[info] is not a valid property of Object."
    return NextResponse.json(
      { error: `The CMS rejected a field: ${message} Register that field in the service plugin.`, detail: message },
      { status: 502 }
    );
  }
  if (res.status === 401 || res.status === 403) {
    return NextResponse.json(
      { error: "The CMS rejected the admin login. Check WP_ADMIN_USER and WP_ADMIN_APP_PASSWORD." },
      { status: 502 }
    );
  }
  if (res.status === 404) {
    return NextResponse.json({ error: "The CMS has no such service. It may already have been removed." }, { status: 502 });
  }
  return NextResponse.json({ error: `WordPress could not ${what} (status ${res.status}).` }, { status: 502 });
}

/** Run a WordPress call, turning a network failure into a clear error too. */
async function callWp(path: string, method: "POST" | "DELETE", body?: unknown): Promise<Response | NextResponse> {
  try {
    return await wpFetch(path, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    console.error("[ADMIN SERVICES] could not reach the CMS:", error);
    return NextResponse.json({ error: "Could not reach the CMS. Check NEXT_PUBLIC_WP_URL and that the CMS is running." }, { status: 502 });
  }
}

/** Create a new service */
export async function POST(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const parsed = CreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const discountError = checkDiscount(d.discountType, d.discountValue);
  if (discountError) return NextResponse.json({ error: discountError }, { status: 400 });

  const notConfigured = cmsNotConfigured();
  if (notConfigured) return notConfigured;

  const res = await callWp("/wp/v2/service", "POST", {
    title: d.title,
    status: "publish",
    meta: {
      price: d.price,
      category: d.category,
      available: d.available,
      hours_note: d.hoursNote,
      info: d.info,
      discount_type: d.discountType,
      discount_value: d.discountType ? d.discountValue : 0,
    },
  });
  if (res instanceof NextResponse) return res;
  if (!res.ok) return cmsError(res, "save the service");

  const created = await res.json();
  return NextResponse.json({ success: true, id: String(created.id), slug: created.slug });
}

/** Set or remove a discount on an existing service */
export async function PATCH(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const parsed = PatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const discountError = checkDiscount(d.discountType, d.discountValue);
  if (discountError) return NextResponse.json({ error: discountError }, { status: 400 });

  const notConfigured = cmsNotConfigured();
  if (notConfigured) return notConfigured;

  // WordPress accepts POST for updates.
  const res = await callWp(`/wp/v2/service/${d.id}`, "POST", {
    meta: {
      discount_type: d.discountType,
      discount_value: d.discountType ? d.discountValue : 0,
    },
  });
  if (res instanceof NextResponse) return res;
  if (!res.ok) return cmsError(res, "save the discount");

  return NextResponse.json({ success: true });
}

/** Remove a service. It goes to the WordPress Trash, so it can be restored from wp-admin. */
export async function DELETE(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "id required" }, { status: 400 });

  const notConfigured = cmsNotConfigured();
  if (notConfigured) return notConfigured;

  const res = await callWp(`/wp/v2/service/${id}`, "DELETE");
  if (res instanceof NextResponse) return res;
  if (!res.ok) return cmsError(res, "delete the service");

  return NextResponse.json({ success: true });
}
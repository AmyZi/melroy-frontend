import { NextResponse } from "next/server";
import { wpFetch } from "@/lib/wp-admin";

export const dynamic = "force-dynamic";

/**
 * Public list of services: this is the route the booking page and the dashboard fetch.
 * Every meta key registered in the service plugin is mapped here, so a field that is saved
 * in WordPress but missing from this mapping never reaches the site (that is what kept the
 * (i) on its fallback text).
 */

/** WordPress returns titles HTML-escaped ("&amp;"); React would print that literally. */
const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&#8211;/g, "–")
    .replace(/&#8220;|&#8221;/g, '"');

export async function GET() {
  if (!process.env.NEXT_PUBLIC_WP_URL || !process.env.WP_ADMIN_APP_PASSWORD) {
    console.error("[SERVICES] missing NEXT_PUBLIC_WP_URL or WP_ADMIN_APP_PASSWORD");
    return NextResponse.json({ error: "The CMS connection is not configured." }, { status: 500 });
  }

  try {
    // Oldest first: the order Mel creates services in is the order (and group order) customers see.
    const res = await wpFetch("/wp/v2/service?per_page=100&status=publish&orderby=date&order=asc&_embed=wp:featuredmedia", {
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      console.error("[SERVICES] CMS responded", res.status);
      return NextResponse.json({ error: `The CMS answered with status ${res.status}.` }, { status: 502 });
    }

    const data = await res.json();

    const services = data.map((s: any) => ({
      id: String(s.id),
      slug: s.slug,
      title: decode(s.title.rendered),
      price: Number(s.meta?.price) || 0,
      category: s.meta?.category || "", //          the dropdown group, e.g. "Dreadlocs"
      hoursNote: s.meta?.hours_note || "", //       duration shown under the price
      info: s.meta?.info || "", //                   text under the (i)
      discountType: s.meta?.discount_type || "",
      discountValue: Number(s.meta?.discount_value) || 0,
      available: s.meta?.available !== false, //    default true unless explicitly false
      featuredImage: s._embedded?.["wp:featuredmedia"]?.[0]?.source_url
        ? {
            sourceUrl: s._embedded["wp:featuredmedia"][0].source_url,
            altText: s._embedded["wp:featuredmedia"][0].alt_text || decode(s.title.rendered),
          }
        : null,
    }));

    const response = NextResponse.json({ services });
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[SERVICES] failed:", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** WordPress returns titles HTML-escaped ("&amp;"); React would print that literally. */
const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&#8211;/g, "–")
    .replace(/&#8220;|&#8221;/g, '"');

export async function GET() {
  const WP_URL = process.env.NEXT_PUBLIC_WP_URL;
  const wpUser = process.env.WP_ADMIN_USER;
  const wpPass = process.env.WP_ADMIN_APP_PASSWORD;
  if (!WP_URL || !wpUser || !wpPass) {
    console.error("[SERVICES] missing NEXT_PUBLIC_WP_URL, WP_ADMIN_USER or WP_ADMIN_APP_PASSWORD");
    return NextResponse.json({ error: "The CMS connection is not configured." }, { status: 500 });
  }

  try {
    const res = await fetch(`${WP_URL.replace(/\/$/, "")}/wp-json/wp/v2/service?per_page=100&status=publish&_embed=wp:featuredmedia`, {
      headers: { Authorization: "Basic " + Buffer.from(`${wpUser}:${wpPass}`).toString("base64") },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[SERVICES] CMS responded", res.status);
      return NextResponse.json({ error: `The CMS answered with status ${res.status}.` }, { status: 502 });
    }

    const data = await res.json();

    const services = data.map((s: any) => ({
      id: s.id.toString(),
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
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

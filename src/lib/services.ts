import { wpFetch } from "@/lib/wp-admin";

export type Service = {
  id: string;
  slug: string;
  title: string;
  price: number;
  category: string;
  hoursNote: string;
  info: string;
  discountType: string;
  discountValue: number;
  available: boolean;
  featuredImage: { sourceUrl: string; altText: string } | null;
};

const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&#8211;/g, "–")
    .replace(/&#8220;|&#8221;/g, '"');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapService(s: any): Service {
  const media = s._embedded?.["wp:featuredmedia"]?.[0];
  return {
    id: String(s.id),
    slug: s.slug,
    title: decode(s.title.rendered),
    price: Number(s.meta?.price) || 0,
    category: s.meta?.category || "",
    hoursNote: s.meta?.hours_note || "",
    info: s.meta?.info || "",
    discountType: s.meta?.discount_type || "",
    discountValue: Number(s.meta?.discount_value) || 0,
    available: s.meta?.available !== false,
    featuredImage: media?.source_url
      ? { sourceUrl: media.source_url, altText: media.alt_text || decode(s.title.rendered) }
      : null,
  };
}

export async function getServices(): Promise<Service[]> {
  const res = await wpFetch(
    "/wp/v2/service?per_page=100&status=publish&orderby=date&order=asc&_embed=wp:featuredmedia",
    { signal: AbortSignal.timeout(15_000) }
  );
  if (!res.ok) throw new Error(`The CMS answered with status ${res.status}.`);
  return (await res.json()).map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  try {
    const res = await wpFetch(
      `/wp/v2/service?slug=${encodeURIComponent(slug)}&status=publish&_embed=wp:featuredmedia`,
      { signal: AbortSignal.timeout(15_000) }
    );
    if (!res.ok) {
      console.error("[SERVICE PAGE] CMS responded", res.status);
      return null;
    }
    const data = await res.json();
    return data[0] ? mapService(data[0]) : null;
  } catch (err) {
    console.error("[SERVICE PAGE] failed:", err instanceof Error ? err.message : err);
    return null;
  }
}
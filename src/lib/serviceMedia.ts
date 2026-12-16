import { cache } from "react";

export type ServiceMedia = { image: string; video?: string; alt: string };

export type SignatureStyle = {
  slug: string;
  title: string;
  caption: string;
  alt: string;
  image: string;
  video?: string;
};

export const defaultServiceImage = "/images/styles/knotless.jpg";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const SIGNATURE_TAG = "signature";

// ---------- URL builders ----------
const imgUrl = (id: string, t: string) =>
  `https://res.cloudinary.com/${CLOUD}/image/upload/${t}/${id}`;
const vidUrl = (id: string, t: string) =>
  `https://res.cloudinary.com/${CLOUD}/video/upload/${t}/${id}`;
const posterUrl = (id: string, t: string) =>
  `https://res.cloudinary.com/${CLOUD}/video/upload/so_0,${t}/${id}.jpg`;

// ---------- Cloudinary listing (one place, used by everything) ----------
type Resource = {
  public_id: string;
  tags?: string[];
  context?: { custom?: Record<string, string> };
};

async function list(type: "image" | "video"): Promise<Resource[]> {
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!CLOUD || !key || !secret) return [];

  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD}/resources/${type}?max_results=500&context=true&tags=true`,
      {
        headers: { Authorization: `Basic ${credentials}` },
        next: { revalidate: 3600 },
      }
    );
    const data = await res.json();
    return data.resources ?? [];
  } catch {
    return [];
  }
}

const slugOf = (publicId: string) => publicId.split("/").pop() ?? publicId;
const prettyName = (slug: string) =>
  slug.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// Merge image + video that share a name into one entry
type Entry = {
  slug: string;
  imageId?: string;
  videoId?: string;
  tags: string[];
  ctx: Record<string, string>;
};

const load = cache(async (): Promise<Entry[]> => {
  const [images, videos] = await Promise.all([list("image"), list("video")]);
  const entries = new Map<string, Entry>();

  const add = (r: Resource, kind: "image" | "video") => {
    const slug = slugOf(r.public_id);
    const e = entries.get(slug) ?? { slug, tags: [], ctx: {} };
    if (kind === "image") e.imageId = r.public_id;
    else e.videoId = r.public_id;
    e.tags = [...e.tags, ...(r.tags ?? [])];
    e.ctx = { ...e.ctx, ...(r.context?.custom ?? {}) };
    entries.set(slug, e);
  };

  images.forEach((r) => add(r, "image"));
  videos.forEach((r) => add(r, "video"));
  return [...entries.values()];
});

// ---------- For TopServices: map by slug ----------
export async function getServiceMedia(): Promise<Record<string, ServiceMedia>> {
  const t = "f_auto,q_auto,c_fill,ar_1:1,w_800";
  const map: Record<string, ServiceMedia> = {};

  for (const e of await load()) {
    const image = e.imageId
      ? imgUrl(e.imageId, t)
      : posterUrl(e.videoId!, t); // video-only: first frame as poster
    map[e.slug] = {
      image,
      video: e.videoId
        ? vidUrl(e.videoId, "f_auto,q_auto,c_fill,ar_1:1,w_640")
        : undefined,
      alt:
        e.ctx.alt ||
        `${prettyName(e.slug)} at Melroy Beauty Salon in Göteborg`,
    };
  }
  return map;
}

// ---------- For SignatureStyles: assets tagged "signature" ----------
const FALLBACK_STYLES: SignatureStyle[] = [
  {
    slug: "cornrows",
    title: "Cornrows",
    caption: "Clean, precise cornrow styling tailored to your pattern and density.",
    alt: "Cornrows at Melroy Beauty Salon in Göteborg",
    image: `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto/plain_cornrow_kdzwrn`,
  },
  {
    slug: "stitch-braids",
    title: "Stitch Braids",
    caption: "Crisp stitch braids for a sharp, defined finish that lasts.",
    alt: "Stitch braids at Melroy Beauty Salon in Göteborg",
    image: `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto/stitch_braidsjpeg_k9v8ye`,
  },
  {
    slug: "coi-leray-braids",
    title: "Coi Leray Braids",
    caption: "The signature simple and bold braids.",
    alt: "Coi Leray braids at Melroy Beauty Salon in Göteborg",
    image: `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto/coiLeray_mikbob`,
  },
];

export async function getSignatureStyles(): Promise<SignatureStyle[]> {
  const t = "f_auto,q_auto,c_limit,w_1000";

  const items = (await load())
    .filter((e) => e.tags.includes(SIGNATURE_TAG))
    .sort((a, b) => Number(a.ctx.order ?? 999) - Number(b.ctx.order ?? 999))
    .map((e): SignatureStyle => {
      const title = e.ctx.title || prettyName(e.slug);
      return {
        slug: e.slug,
        title,
        caption: e.ctx.caption || "",
        alt: e.ctx.alt || `${title} at Melroy Beauty Salon in Göteborg`,
        image: e.imageId ? imgUrl(e.imageId, t) : posterUrl(e.videoId!, t),
        video: e.videoId
          ? vidUrl(e.videoId, "f_auto,q_auto,c_limit,w_720")
          : undefined,
      };
    });

  return items.length > 0 ? items : FALLBACK_STYLES;
}
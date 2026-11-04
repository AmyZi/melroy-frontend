import { wpFetch } from "@/lib/wp-admin";
import type { Discount } from "@/lib/pricing";

export type SizeVariant = { label: string; price: number; hours_min: number; hours_max: number };

export type PricedService = {
  id: string;
  title: string;
  price: number;
  available: boolean;
  sizes: SizeVariant[];
  discount: Discount;
};

export async function getServiceById(id: string): Promise<PricedService | null> {
  const res = await wpFetch(`/wp/v2/service/${id}`);
  if (!res.ok) return null;

  const s = await res.json();
  if (s.status !== "publish") return null;

  const m = s.meta ?? {};
  let sizes: SizeVariant[] = [];
  try { sizes = JSON.parse(m.size_variants || "[]") || []; } catch { /* no sizes */ }

  const type = m.discount_type === "percent" || m.discount_type === "amount" ? m.discount_type : "";

  return {
    id: String(s.id),
    title: String(s.title?.rendered ?? "").replace(/&amp;|&#038;/g, "&"),
    price: Number(m.price) || 0,
    available: m.available !== false,
    sizes,
    discount: { type, value: Number(m.discount_value) || 0 },
  };
}
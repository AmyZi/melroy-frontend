import type { Discount } from "@/lib/pricing";

/**
 * A bookable service. Each service is one row in the booking list.
 * Services that share the same `category` (e.g. "Dreadlocs") are shown together in a dropdown group.
 */
export type Service = {
  id: string;
  slug: string;
  title: string;
  price: number;
  /** Group name, e.g. "Dreadlocs". Empty = shown as a single row. */
  category?: string;
  discountType?: "" | "percent" | "amount";
  discountValue?: number;
  available: boolean;
  /** Duration shown under the price, e.g. "2–3 hrs" or "120 min" (free text). */
  hoursNote?: string;
  /** Extra information shown under the (i): for example which size the price is listed for. */
  info?: string;
  featuredImage?: {
    sourceUrl: string;
    altText?: string;
  } | null;
};

export const discountOf = (s: Service | null): Discount => ({
  type: s?.discountType ?? "",
  value: s?.discountValue ?? 0,
});

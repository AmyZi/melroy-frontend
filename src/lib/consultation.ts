import { finalPrice } from "@/lib/pricing";

/**
 * Consultation helpers shared by the booking wizard (browser) and the free-booking API (server).
 * Prices go through the project's own finalPrice(), so the banner, the cards, the form and
 * the server always show and charge the same amount.
 */
export type DiscountType = "" | "percent" | "amount";

export type ConsultationService = {
  id: string;
  slug: string;
  title: string;
  price: number;
  available: boolean;
  discountType?: DiscountType;
  discountValue?: number;
  sizeVariants?: string;
  hoursNote?: string;
  featuredImage?: { sourceUrl: string; altText?: string } | null;
};

export type PriceInfo = { base: number; final: number; discounted: boolean };

export function priceAfterDiscount(
  service: Pick<ConsultationService, "price" | "discountType" | "discountValue">
): PriceInfo {
  const base = Math.max(0, Number(service.price) || 0);
  const final = Math.max(
    0,
    finalPrice(base, { type: service.discountType ?? "", value: Number(service.discountValue) || 0 })
  );
  return { base, final, discounted: final < base };
}

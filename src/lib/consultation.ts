import { finalPrice } from "@/lib/pricing";
import type { Service } from "@/lib/booking-types";

/**
 * Consultation helpers shared by the booking wizard (browser) and the free-booking API (server).
 * Prices go through the project's own finalPrice(), so the banner, the cards, the form and
 * the server always show and charge the same amount.
 */
/** Fixed settings for the consultation (kept here so a missing config field can't hide the banner). */
export const CONSULTATION = { slug: "consultation", minutes: 30, stylist: "Mel" } as const;

/** True for the consultation service itself (WordPress may name a duplicate "consultation-2"). */
export function isConsultation(service?: { slug: string } | null): boolean {
  return !!service && (service.slug === CONSULTATION.slug || service.slug.startsWith(`${CONSULTATION.slug}-`));
}

export function findConsultation<T extends { slug: string }>(services: T[]): T | undefined {
  return services.find((s) => s.slug === CONSULTATION.slug) ?? services.find((s) => isConsultation(s));
}

export type DiscountType = "" | "percent" | "amount";

export type ConsultationService = Service;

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

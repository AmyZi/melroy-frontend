export type Discount = { type: "" | "percent" | "amount"; value: number };

export function discountAmount(price: number, d?: Discount | null): number {
  if (!d || !d.type || d.value <= 0 || price <= 0) return 0;
  const raw = d.type === "percent" ? Math.round((price * Math.min(d.value, 100)) / 100) : d.value;
  return Math.min(raw, price);
}

export function finalPrice(price: number, d?: Discount | null): number {
  return price - discountAmount(price, d);
}

export function depositFor(total: number): number {
  return Math.round(total * 0.2);
}

export function discountLabel(d?: Discount | null): string {
  if (!d || !d.type || d.value <= 0) return "";
  return d.type === "percent" ? `−${d.value}%` : `−${d.value} SEK`;
}
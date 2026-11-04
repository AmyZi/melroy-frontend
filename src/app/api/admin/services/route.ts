import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin-auth";
import { wpFetch } from "@/lib/wp-admin";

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
  category: z.string().trim().max(40).default(""),
  price: z.number().int().min(0).default(0),
  sizes: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(40),
        price: z.number().int().min(1),
        hours_min: z.number().min(0.5).max(24),
        hours_max: z.number().min(0.5).max(24),
      })
    )
    .max(8)
    .default([]),
  hoursNote: z.string().trim().max(200).default(""),
  available: z.boolean().default(true),
  ...discountShape,
});

const PatchSchema = z.object({ id: z.string().regex(/^\d+$/), ...discountShape });

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });

function firstIssue(error: z.ZodError) {
  const i = error.issues[0];
  return `${i.path.join(".") || "request"}: ${i.message}`;
}

/** Create a new service */
export async function POST(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();

  const parsed = CreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  const d = parsed.data;

  const discountError = checkDiscount(d.discountType, d.discountValue);
  if (discountError) return NextResponse.json({ error: discountError }, { status: 400 });

  // With sizes, the list price is the cheapest size ("from X SEK")
  const price = d.sizes.length > 0 ? Math.min(...d.sizes.map((s) => s.price)) : d.price;
  if (price < 1) {
    return NextResponse.json({ error: "Add a price or at least one size." }, { status: 400 });
  }

  const res = await wpFetch("/wp/v2/service", {
    method: "POST",
    body: JSON.stringify({
      title: d.title,
      status: "publish",
      meta: {
        price,
        category: d.category,
        available: d.available,
        size_variants: JSON.stringify(d.sizes),
        hours_note: d.hoursNote,
        discount_type: d.discountType,
        discount_value: d.discountType ? d.discountValue : 0,
      },
    }),
  });

  if (!res.ok) {
    console.error("[ADMIN SERVICES] create failed:", res.status, await res.text());
    return NextResponse.json({ error: "WordPress could not save the service." }, { status: 502 });
  }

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

  const res = await wpFetch(`/wp/v2/service/${d.id}`, {
    method: "POST",
    body: JSON.stringify({
      meta: {
        discount_type: d.discountType,
        discount_value: d.discountType ? d.discountValue : 0,
      },
    }),
  });

  if (!res.ok) {
    console.error("[ADMIN SERVICES] patch failed:", res.status, await res.text());
    return NextResponse.json({ error: "WordPress could not save the discount." }, { status: 502 });
  }
  return NextResponse.json({ success: true });
}
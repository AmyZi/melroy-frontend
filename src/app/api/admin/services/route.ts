import { NextRequest, NextResponse } from "next/server";
import { adminGuard, wpRequest } from "@/lib/wp-admin";

/**
 * Admin writes for services. The field names below are the WordPress meta keys
 * registered in the service plugin: price, category, available, hours_note, info,
 * discount_type, discount_value.
 */

type DiscountType = "" | "percent" | "amount";

function cleanDiscount(type: unknown, value: unknown): { type: DiscountType; value: number } | string {
  const t = (type ?? "") as DiscountType;
  if (!["", "percent", "amount"].includes(t)) return "Unknown discount type.";
  const v = Math.round(Number(value) || 0);
  if (t === "") return { type: "", value: 0 };
  if (v < 1) return "Give the discount a value.";
  if (t === "percent" && v > 100) return "A percent discount can't be more than 100.";
  return { type: t, value: v };
}

/** Create a service. */
export async function POST(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const title = String(body.title ?? "").trim();
  const category = String(body.category ?? "").trim();
  const hoursNote = String(body.hoursNote ?? "").trim(); // "Duration" in the form
  const info = String(body.info ?? "").trim(); //            shown under the (i)
  const price = Math.round(Number(body.price));

  if (!title || title.length > 120) return NextResponse.json({ error: "Give the service a name." }, { status: 400 });
  if (!Number.isFinite(price) || price < 0 || price > 100000) {
    return NextResponse.json({ error: "Give the service a price (0 for free)." }, { status: 400 });
  }
  if (category.length > 60 || hoursNote.length > 80 || info.length > 300) {
    return NextResponse.json({ error: "One of the fields is too long." }, { status: 400 });
  }
  const discount = cleanDiscount(body.discountType, body.discountValue);
  if (typeof discount === "string") return NextResponse.json({ error: discount }, { status: 400 });

  const result = await wpRequest("/wp-json/wp/v2/service", {
    method: "POST",
    body: {
      title,
      status: "publish",
      meta: {
        price,
        category,
        available: true,
        hours_note: hoursNote,
        info,
        discount_type: discount.type,
        discount_value: discount.value,
      },
    },
  });
  if (!result.ok) return result.response;

  return NextResponse.json({ success: true, id: result.data?.id });
}

/** Change a service's discount. */
export async function PATCH(req: NextRequest) {
  const denied = await adminGuard(req);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const id = parseInt(String(body?.id ?? ""), 10);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "id required" }, { status: 400 });

  const discount = cleanDiscount(body.discountType, body.discountValue);
  if (typeof discount === "string") return NextResponse.json({ error: discount }, { status: 400 });

  const result = await wpRequest(`/wp-json/wp/v2/service/${id}`, {
    method: "PUT",
    body: { meta: { discount_type: discount.type, discount_value: discount.value } },
  });
  if (!result.ok) return result.response;

  return NextResponse.json({ success: true });
}

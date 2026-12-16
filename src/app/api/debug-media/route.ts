import { NextResponse } from "next/server";
import { getServiceMedia } from "@/lib/serviceMedia";

export const dynamic = "force-dynamic";

export async function GET() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  const env = {
    cloudName: cloudName ?? null,
    hasKey: Boolean(apiKey),
    hasSecret: Boolean(apiSecret),
  };

  let raw: unknown = null;
  if (cloudName && apiKey && apiSecret) {
    const credentials = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/image?max_results=5`,
      { headers: { Authorization: `Basic ${credentials}` }, cache: "no-store" }
    );
    raw = { status: res.status, body: await res.json() };
  }

  const keys = Object.keys(await getServiceMedia());
  return NextResponse.json({ env, raw, keys });
}
import { salonSchema, serializeJsonLd } from "@/config/salonLocation";

export function LocalBusinessSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(salonSchema()) }}
    />
  );
}

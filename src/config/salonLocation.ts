import { site } from "@/config/melroy";
import { parseCoordinates, withinRadius, type Coordinates } from "@/lib/geography";

// Only enter towns actually served. Coordinates are town centers, in decimal degrees.
const serviceTowns: (Coordinates & { name: string })[] = [];

export const serviceRadiusKm = 50;
const coordinates = parseCoordinates(
  process.env.SALON_PUBLIC_LATITUDE,
  process.env.SALON_PUBLIC_LONGITUDE,
);

const street = process.env.SALON_PUBLIC_STREET?.trim();
const city = process.env.SALON_PUBLIC_CITY?.trim() || site.city;
const postalCode = process.env.SALON_PUBLIC_POSTAL_CODE?.trim();
const country = process.env.SALON_PUBLIC_COUNTRY?.trim() || "SE";

// Publish a street address only when the complete public address is supplied.
const address = street && postalCode ? {
  "@type": "PostalAddress",
  streetAddress: street,
  addressLocality: city,
  postalCode,
  addressCountry: country,
} : undefined;

export const salonLocation = {
  city,
  address,
  coordinates,
  mobileEnabled: process.env.SALON_MOBILE_SERVICE === "true" && coordinates !== null,
  nearbyTowns: coordinates ? withinRadius(coordinates, serviceTowns, serviceRadiusKm) : [],
};

export const salonId = `${site.url}/#salon`;

export function serviceArea() {
  const { coordinates: center, mobileEnabled, city } = salonLocation;
  if (!mobileEnabled || !center) return { "@type": "City", name: city };
  return {
    "@type": "GeoCircle",
    geoMidpoint: { "@type": "GeoCoordinates", ...center },
    geoRadius: serviceRadiusKm * 1000,
  };
}

export function salonSchema() {
  const { address, coordinates } = salonLocation;
  return {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    "@id": salonId,
    name: site.name,
    url: site.url,
    email: site.contact.email,
    telephone: site.contact.phoneHref.replace(/^tel:/, ""),
    ...(address && { address }),
    ...(coordinates && { geo: { "@type": "GeoCoordinates", ...coordinates } }),
    areaServed: serviceArea(),
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

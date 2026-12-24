export type Coordinates = { latitude: number; longitude: number };

export function parseCoordinates(
  latitude: string | undefined,
  longitude: string | undefined,
): Coordinates | null {
  if (!latitude?.trim() || !longitude?.trim()) return null;
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) ||
      Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { latitude: lat, longitude: lon };
}

/** Great-circle distance in kilometers. */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) *
    Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}

export function withinRadius<T extends Coordinates>(
  center: Coordinates, places: readonly T[], radiusKm: number,
): T[] {
  return places.filter((place) =>
    parseCoordinates(String(place.latitude), String(place.longitude)) !== null &&
    distanceKm(center, place) <= radiusKm
  );
}

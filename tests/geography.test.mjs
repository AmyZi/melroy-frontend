import test from "node:test";
import assert from "node:assert/strict";
import { parseCoordinates, distanceKm, withinRadius } from "../src/lib/geography.ts";

test("coordinates require two valid values", () => {
  assert.equal(parseCoordinates("", "12"), null);
  assert.equal(parseCoordinates("91", "12"), null);
  assert.equal(parseCoordinates("57", "181"), null);
  assert.equal(parseCoordinates("NaN", "12"), null);
  assert.deepEqual(parseCoordinates("0", "0"), { latitude: 0, longitude: 0 });
});

test("great-circle distance and radius filtering", () => {
  const center = { latitude: 0, longitude: 0 };
  const places = [
    { name: "near", latitude: 0.3, longitude: 0 },
    { name: "far", latitude: 0.6, longitude: 0 },
    { name: "invalid", latitude: 100, longitude: 0 },
  ];
  assert.equal(distanceKm(center, center), 0);
  assert.ok(Math.abs(distanceKm(center, places[0]) - 33.36) < 0.1);
  assert.deepEqual(withinRadius(center, places, 50).map((p) => p.name), ["near"]);
});

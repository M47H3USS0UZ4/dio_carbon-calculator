import { haversineKm } from "../src/services/distance.js";

describe("Distance Module", () => {
  test("should calculate distance between two points", () => {
    // São Paulo
    const sp = { lat: -23.5505, lon: -46.6333 };
    // Rio de Janeiro
    const rj = { lat: -22.9068, lon: -43.1729 };

    const dist = haversineKm(sp, rj);
    // Distance should be approx 350-360km
    expect(dist).toBeGreaterThan(350);
    expect(dist).toBeLessThan(360);
  });

  test("should return 0 for same location", () => {
    const sp = { lat: -23.5505, lon: -46.6333 };
    expect(haversineKm(sp, sp)).toBe(0);
  });

  test("should handle negative coordinates", () => {
    const a = { lat: -10, lon: -10 };
    const b = { lat: -11, lon: -11 };
    expect(haversineKm(a, b)).toBeGreaterThan(0);
  });

  test("should be symmetric", () => {
    const a = { lat: 0, lon: 0 };
    const b = { lat: 10, lon: 10 };
    expect(haversineKm(a, b)).toBeCloseTo(haversineKm(b, a));
  });

  test("should work across dateline roughly", () => {
    const a = { lat: 0, lon: 179 };
    const b = { lat: 0, lon: -179 };
    // 2 degrees longitude at equator is approx 222km
    expect(haversineKm(a, b)).toBeCloseTo(222, -1);
  });

  test("should return number", () => {
    const a = { lat: 0, lon: 0 };
    const b = { lat: 1, lon: 1 };
    expect(typeof haversineKm(a, b)).toBe("number");
  });
});

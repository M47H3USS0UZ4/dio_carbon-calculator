import { haversineKm } from "../src/services/distance.js";

describe("Distance Module - haversineKm", () => {
  test("should return 0 for same point", () => {
    const point = { lat: -23.5505, lon: -46.6333 }; // São Paulo
    const distance = haversineKm(point, point);
    expect(distance).toBe(0);
  });

  test("should calculate distance between São Paulo and Rio de Janeiro correctly", () => {
    const sao_paulo = { lat: -23.5505, lon: -46.6333 };
    const rio_de_janeiro = { lat: -22.9068, lon: -43.1729 };

    const distance = haversineKm(sao_paulo, rio_de_janeiro);

    // Expected range: ~340-380 km (via haversine, road distance is higher ~430 km)
    expect(distance).toBeGreaterThan(340);
    expect(distance).toBeLessThan(380);
  });

  test("should be symmetric (distance A->B equals B->A)", () => {
    const sao_paulo = { lat: -23.5505, lon: -46.6333 };
    const brasilia = { lat: -15.7939, lon: -47.8828 };

    const d1 = haversineKm(sao_paulo, brasilia);
    const d2 = haversineKm(brasilia, sao_paulo);

    expect(d1).toBeCloseTo(d2, 5);
  });

  test("should calculate distance for distant cities (Manaus to Porto Alegre)", () => {
    const manaus = { lat: -3.119, lon: -60.0217 };
    const porto_alegre = { lat: -30.0346, lon: -51.2177 };

    const distance = haversineKm(manaus, porto_alegre);

    // Expected range: ~2800-3200 km (very distant cities)
    expect(distance).toBeGreaterThan(2800);
    expect(distance).toBeLessThan(3200);
  });

  test("should handle negative coordinates correctly", () => {
    const point1 = { lat: -10, lon: -50 };
    const point2 = { lat: -20, lon: -60 };

    const distance = haversineKm(point1, point2);

    expect(distance).toBeGreaterThan(0);
    expect(Number.isFinite(distance)).toBe(true);
  });

  test("should return positive finite number", () => {
    const sao_paulo = { lat: -23.5505, lon: -46.6333 };
    const rio_de_janeiro = { lat: -22.9068, lon: -43.1729 };

    const distance = haversineKm(sao_paulo, rio_de_janeiro);

    expect(Number.isFinite(distance)).toBe(true);
    expect(distance).toBeGreaterThanOrEqual(0);
  });
});

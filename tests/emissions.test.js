import {
  calcEmissionsForMode,
  compareModes,
  toKgFormatted,
} from "../src/services/emissions.js";

describe("Emissions Module", () => {
  const mockFactors = {
    car: { g_per_km: 171, per_passenger: true },
    bus: { g_per_km: 104, per_passenger: true },
    train: { g_per_km: 41, per_passenger: true },
    flight: {
      g_per_km: 255,
      rf_factor: 1.9,
      class_multipliers: { economy: 1.0, business: 1.5 },
      per_passenger: true,
    },
  };

  describe("calcEmissionsForMode", () => {
    test("should calculate car emissions correctly", () => {
      const result = calcEmissionsForMode(
        "car",
        100,
        { passengers: 1 },
        mockFactors,
      );
      const expected = 171 * 100; // 17100 grams = 17.1 kg
      expect(result).toBe(expected);
    });

    test("should divide by passengers for car", () => {
      const result = calcEmissionsForMode(
        "car",
        100,
        { passengers: 3 },
        mockFactors,
      );
      const expected = (171 * 100) / 3; // per_passenger: true
      expect(result).toBe(expected);
    });

    test("should handle roundTrip (multiply by 2)", () => {
      const result = calcEmissionsForMode(
        "car",
        100,
        { passengers: 1, roundTrip: true },
        mockFactors,
      );
      const expected = 171 * 100 * 2; // roundTrip doubles
      expect(result).toBe(expected);
    });

    test("should calculate flight with rf_factor", () => {
      const result = calcEmissionsForMode(
        "flight",
        100,
        { passengers: 1, flightClass: "economy" },
        mockFactors,
      );
      const expected = (255 * 100 * 1.9 * 1.0) / 1; // rf_factor × class_multiplier
      expect(result).toBe(expected);
    });

    test("should apply business class multiplier to flight", () => {
      const economy = calcEmissionsForMode(
        "flight",
        100,
        { passengers: 1, flightClass: "economy" },
        mockFactors,
      );
      const business = calcEmissionsForMode(
        "flight",
        100,
        { passengers: 1, flightClass: "business" },
        mockFactors,
      );

      expect(business).toBeCloseTo(economy * 1.5, 5);
    });

    test("should calculate bus emissions correctly", () => {
      const result = calcEmissionsForMode(
        "bus",
        100,
        { passengers: 1 },
        mockFactors,
      );
      const expected = 104 * 100; // 10400 grams = 10.4 kg
      expect(result).toBe(expected);
    });

    test("should calculate train emissions correctly", () => {
      const result = calcEmissionsForMode(
        "train",
        100,
        { passengers: 1 },
        mockFactors,
      );
      const expected = 41 * 100; // 4100 grams = 4.1 kg
      expect(result).toBe(expected);
    });

    test("should throw error for unknown mode", () => {
      expect(() => {
        calcEmissionsForMode("unknown", 100, { passengers: 1 }, mockFactors);
      }).toThrow();
    });

    test("should handle zero passengers gracefully", () => {
      const result = calcEmissionsForMode(
        "car",
        100,
        { passengers: 0 },
        mockFactors,
      );
      // When passengers is 0 and per_passenger is true, should not divide (avoids Infinity)
      expect(Number.isFinite(result)).toBe(true);
    });
  });

  describe("compareModes", () => {
    test("should return emissions for all four modes", () => {
      const result = compareModes(100, { passengers: 1 }, mockFactors);

      expect(result).toHaveProperty("car");
      expect(result).toHaveProperty("bus");
      expect(result).toHaveProperty("train");
      expect(result).toHaveProperty("flight");
    });

    test("should return object with 4 modes", () => {
      const result = compareModes(100, { passengers: 1 }, mockFactors);
      expect(Object.keys(result)).toHaveLength(4);
    });

    test("should calculate all modes for realistic distance (357 km)", () => {
      const options = {
        passengers: 1,
        roundTrip: false,
        flightClass: "economy",
      };
      const result = compareModes(357, options, mockFactors);

      // Approximate expected values
      const expectedCar = Math.round(171 * 357); // ~61047 grams
      const expectedBus = Math.round(104 * 357); // ~37128 grams
      const expectedTrain = Math.round(41 * 357); // ~14637 grams
      const expectedFlight = Math.round(255 * 357 * 1.9 * 1.0); // ~174399 grams

      expect(result.car).toBeCloseTo(expectedCar, -2); // Within 100
      expect(result.bus).toBeCloseTo(expectedBus, -2);
      expect(result.train).toBeCloseTo(expectedTrain, -2);
      expect(result.flight).toBeCloseTo(expectedFlight, -2);
    });

    test("should apply roundTrip to all modes equally", () => {
      const optionsNoRoundTrip = { passengers: 1, roundTrip: false };
      const optionsRoundTrip = { passengers: 1, roundTrip: true };

      const resultNoRoundTrip = compareModes(
        100,
        optionsNoRoundTrip,
        mockFactors,
      );
      const resultRoundTrip = compareModes(100, optionsRoundTrip, mockFactors);

      Object.keys(resultNoRoundTrip).forEach((mode) => {
        expect(resultRoundTrip[mode]).toBeCloseTo(
          resultNoRoundTrip[mode] * 2,
          5,
        );
      });
    });
  });

  describe("toKgFormatted", () => {
    test("should convert grams to kg", () => {
      const result = toKgFormatted(1000);
      expect(parseFloat(result)).toBeCloseTo(1, 2);
    });

    test("should format with 2 decimal places by default", () => {
      const result = toKgFormatted(1234.567);
      expect(result).toMatch(/^\d+\.\d{2}$/);
    });

    test("should respect custom decimal places", () => {
      const result = toKgFormatted(1234.567, 1);
      expect(result).toMatch(/^\d+\.\d{1}$/);
    });

    test("should convert 61047 grams to ~61.05 kg", () => {
      const result = toKgFormatted(61047);
      expect(parseFloat(result)).toBeCloseTo(61.05, 2);
    });

    test("should return string", () => {
      const result = toKgFormatted(1000);
      expect(typeof result).toBe("string");
    });
  });

  describe("Integration Tests", () => {
    test("should calculate complete trip: SP → RJ, ida/volta, 3 passengers, business", () => {
      const distance = 357; // km via Nominatim
      const options = {
        passengers: 3,
        roundTrip: true,
        flightClass: "business",
      };

      const results = compareModes(distance, options, mockFactors);

      // All values should be positive and finite
      Object.values(results).forEach((emission) => {
        expect(Number.isFinite(emission)).toBe(true);
        expect(emission).toBeGreaterThan(0);
      });

      // Flight should be highest due to rf_factor and business class
      expect(results.flight).toBeGreaterThan(results.car);
      expect(results.flight).toBeGreaterThan(results.bus);
      expect(results.flight).toBeGreaterThan(results.train);

      // Train should be lowest
      expect(results.train).toBeLessThan(results.car);
      expect(results.train).toBeLessThan(results.bus);
    });

    test("should show relative impact: train vs flight", () => {
      const distance = 357;
      const options = { passengers: 1, roundTrip: false };

      const results = compareModes(distance, options, mockFactors);
      const ratio = results.flight / results.train;

      // Flight should be roughly 12x worse than train
      expect(ratio).toBeGreaterThan(10);
      expect(ratio).toBeLessThan(15);
    });
  });
});

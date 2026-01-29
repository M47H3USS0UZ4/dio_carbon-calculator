import { gramsToKg } from "../utils/format.js";

export function calcEmissionsForMode(mode, distanceKm, options, factors) {
  const f = factors[mode];
  if (!f) throw new Error(`Unknown mode: ${mode}`);
  let grams = f.g_per_km * distanceKm;

  if (mode === "flight") {
    const rf = options?.rfFactor ?? f.rf_factor ?? 1;
    const cls = options?.flightClass ?? "economy";
    const classMult = (f.class_multipliers && f.class_multipliers[cls]) || 1;
    grams *= rf * classMult;
  }
  if (options?.roundTrip) grams *= 2;
  if (f.per_passenger && options?.passengers > 0) grams /= options.passengers;
  return grams;
}

export function compareModes(distanceKm, options, factors) {
  const modes = ["car", "bus", "train", "flight"];
  return modes.reduce((acc, m) => {
    acc[m] = calcEmissionsForMode(m, distanceKm, options, factors);
    return acc;
  }, {});
}

export function toKgFormatted(grams, decimals = 2) {
  return gramsToKg(grams).toFixed(decimals);
}

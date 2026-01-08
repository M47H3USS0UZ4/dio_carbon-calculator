import { ENVIRONMENTAL_EQUIVALENTS } from './config.js';

export function calculateTotalDistanceKm({ distanceKm, isRoundTrip, monthlyFrequency }) {
  const baseDistance = Number(distanceKm);
  const frequency = Number(monthlyFrequency);

  if (!Number.isFinite(baseDistance) || baseDistance < 0) return null;
  if (!Number.isFinite(frequency) || frequency < 1) return null;

  const tripMultiplier = isRoundTrip ? 2 : 1;
  return baseDistance * tripMultiplier * frequency;
}

export function calculateEmissionKg({ distanceKm, isRoundTrip, monthlyFrequency, rateKgPerKm }) {
  const totalDistanceKm = calculateTotalDistanceKm({ distanceKm, isRoundTrip, monthlyFrequency });
  const rate = Number(rateKgPerKm);

  if (totalDistanceKm === null) return null;
  if (!Number.isFinite(rate) || rate < 0) return null;

  const emissionKg = totalDistanceKm * rate;
  return emissionKg;
}

export function calculateEnvironmentalEquivalents(emissionKg) {
  const kg = Number(emissionKg);
  if (!Number.isFinite(kg) || kg < 0) return null;

  return {
    trees_year: kg / ENVIRONMENTAL_EQUIVALENTS.trees_year,
    smartphone_charge: kg / ENVIRONMENTAL_EQUIVALENTS.smartphone_charge,
    kwh_energy: kg / ENVIRONMENTAL_EQUIVALENTS.kwh_energy,
    light_bulb_hour: kg / ENVIRONMENTAL_EQUIVALENTS.light_bulb_hour,
    plastic_bag: kg / ENVIRONMENTAL_EQUIVALENTS.plastic_bag,
    water_liter: kg / ENVIRONMENTAL_EQUIVALENTS.water_liter,
    km_carro_medio: kg / ENVIRONMENTAL_EQUIVALENTS.km_carro_medio,
  };
}

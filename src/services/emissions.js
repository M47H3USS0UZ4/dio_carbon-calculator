// Calcula emissão para um único modo
export function calcEmissionsForMode(mode, distanceKm, options, factors) {
  const factor = factors[mode];
  if (!factor) throw new Error(`Modo de transporte desconhecido: ${mode}`);

  // 1. Base: gramas/km * distância
  let totalGrams = factor.g_per_km * distanceKm;

  // 2. Ajustes Específicos de Voo
  if (mode === "flight") {
    // Fator de Forçamento Radiativo (RF)
    if (factor.rf_factor) {
      totalGrams *= factor.rf_factor;
    }
    // Multiplicador de Classe (Econômica vs Executiva)
    if (options.flightClass && factor.class_multipliers) {
      const multiplier = factor.class_multipliers[options.flightClass] || 1.0;
      totalGrams *= multiplier;
    }
  }

  // 3. Ida e Volta
  if (options.roundTrip) {
    totalGrams *= 2;
  }

  // 4. Divisão por Passageiro (apenas se o modal permitir rateio, como carro)
  // Para voo, o fator geralmente já é "por passageiro", então não se divide novamente
  // Mas no JSON, todos têm "per_passenger: true", exceto carro que precisa dividir.
  if (mode === "car" && options.passengers > 1) {
    totalGrams /= options.passengers;
  }
  // Nota: Em ônibus/trem/avião, o valor g/km já é individual, então não divide.

  return totalGrams;
}

// Compara todos os modos e retorna objeto com resultados
export function compareModes(distanceKm, options, factors) {
  const results = {};
  const modes = ["car", "bus", "train", "flight"];

  modes.forEach((mode) => {
    try {
      results[mode] = calcEmissionsForMode(mode, distanceKm, options, factors);
    } catch (e) {
      console.error(e);
      results[mode] = 0;
    }
  });

  return results;
}

export function toKgFormatted(grams) {
  return (grams / 1000).toFixed(2);
}

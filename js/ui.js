import { TRANSPORT_RATES } from './config.js';
import { BRAZIL_CAPITALS, getDistanceKm } from './routes-data.js';
import { calculateEmissionKg, calculateEnvironmentalEquivalents } from './calculator.js';

function formatKg(value) {
  return `${value.toFixed(2)} kg`;
}

function formatOneDecimal(value) {
  return value.toFixed(1);
}

function formatRoundedInt(value) {
  return String(Math.round(value));
}

function getSelectedRadioValue(name) {
  const selected = document.querySelector(`input[name="${name}"]:checked`);
  return selected ? selected.value : null;
}

export function populateCapitalsSelect(selectEl) {
  selectEl.innerHTML = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Selecione...';
  placeholder.disabled = true;
  placeholder.selected = true;
  selectEl.appendChild(placeholder);

  for (const capital of BRAZIL_CAPITALS.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))) {
    const option = document.createElement('option');
    option.value = capital.key;
    option.textContent = capital.name;
    selectEl.appendChild(option);
  }
}

export function updateTransportRateBadges() {
  const transportInputs = document.querySelectorAll('input[name="transport"]');
  for (const input of transportInputs) {
    const rateKgPerKm = TRANSPORT_RATES[input.value];
    const rateSpan = input.closest('.transport-option')?.querySelector('.transport-rate');
    if (!rateSpan) continue;

    if (typeof rateKgPerKm !== 'number') {
      rateSpan.textContent = '— g/KM';
      continue;
    }

    const gramsPerKm = Math.round(rateKgPerKm * 1000);
    rateSpan.textContent = `${gramsPerKm} g/KM`;
  }
}

export function bindDistanceAutofill({ originSelect, destinationSelect, distanceInput }) {
  const update = () => {
    const originKey = originSelect.value;
    const destinationKey = destinationSelect.value;
    const km = getDistanceKm(originKey, destinationKey);
    if (km === null) return;
    distanceInput.value = String(km);
  };

  originSelect.addEventListener('change', update);
  destinationSelect.addEventListener('change', update);
}

export function bindFormSubmit({ formEl, resultEl }) {
  formEl.addEventListener('submit', (event) => {
    event.preventDefault();

    const origin = formEl.querySelector('#origin')?.value || '';
    const destination = formEl.querySelector('#destination')?.value || '';

    const distanceKm = Number(formEl.querySelector('#distance')?.value);
    const passengers = Number(formEl.querySelector('#passengers')?.value);
    const monthlyFrequency = Number(formEl.querySelector('#monthlyFrequency')?.value);
    const isRoundTrip = Boolean(formEl.querySelector('#roundTrip')?.checked);
    const transportKey = getSelectedRadioValue('transport');

    if (!origin || !destination || !transportKey) {
      resultEl.textContent = 'Preencha origem, destino e transporte.';
      return;
    }

    const rateKgPerKm = TRANSPORT_RATES[transportKey];
    const emissionKg = calculateEmissionKg({ distanceKm, isRoundTrip, monthlyFrequency, rateKgPerKm });

    if (emissionKg === null || !Number.isFinite(emissionKg)) {
      resultEl.textContent = 'Verifique os valores informados.';
      return;
    }

    const perPassenger = Number.isFinite(passengers) && passengers > 0 ? emissionKg / passengers : null;

    const equivalents = calculateEnvironmentalEquivalents(emissionKg);

    if (perPassenger === null) {
      resultEl.innerHTML = `
        <div class="result-summary">Emissão estimada: ${formatKg(emissionKg)} de CO2.</div>
        ${
          equivalents
            ? `
        <div class="result-equivalents" aria-label="Equivalências Ambientais">
          <div class="result-equivalents-title">Equivalências Ambientais</div>
          <ul>
            <li>Árvores: <strong>${formatOneDecimal(equivalents.trees_year)}</strong></li>
            <li>Cargas de Smartphone: <strong>${formatRoundedInt(equivalents.smartphone_charge)}</strong></li>
            <li>kWh de energia: <strong>${formatOneDecimal(equivalents.kwh_energy)}</strong></li>
            <li>Km rodados em carro médio: <strong>${formatRoundedInt(equivalents.km_carro_medio)}</strong></li>
          </ul>
        </div>`
            : ''
        }
      `;
      return;
    }

    resultEl.innerHTML = `
      <div class="result-summary">Emissão estimada: ${formatKg(emissionKg)} de CO2 (${formatKg(perPassenger)} por passageiro).</div>
      ${
        equivalents
          ? `
      <div class="result-equivalents" aria-label="Equivalências Ambientais">
        <div class="result-equivalents-title">Equivalências Ambientais</div>
        <ul>
          <li>Árvores: <strong>${formatOneDecimal(equivalents.trees_year)}</strong></li>
          <li>Cargas de Smartphone: <strong>${formatRoundedInt(equivalents.smartphone_charge)}</strong></li>
          <li>kWh de energia: <strong>${formatOneDecimal(equivalents.kwh_energy)}</strong></li>
          <li>Km rodados em carro médio: <strong>${formatRoundedInt(equivalents.km_carro_medio)}</strong></li>
        </ul>
      </div>`
          : ''
      }
    `;
  });
}

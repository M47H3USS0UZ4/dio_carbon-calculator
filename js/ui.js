import { TRANSPORT_RATES } from './config.js';
import { BRAZIL_CAPITALS, getDistanceKm } from './routes-data.js';
import { calculateEmissionKg, calculateEnvironmentalEquivalents } from './calculator.js';

const FORMAT_PT_BR_0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const FORMAT_PT_BR_1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const FORMAT_PT_BR_2 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function formatKg(value) {
  return `${FORMAT_PT_BR_2.format(value)} kg`;
}

function formatOneDecimal(value) {
  return FORMAT_PT_BR_1.format(value);
}

function formatRoundedInt(value) {
  return FORMAT_PT_BR_0.format(Math.round(value));
}

function getImpactAnalysis(emissionKg) {
  const kg = Number(emissionKg);
  if (!Number.isFinite(kg) || kg < 0) return null;

  if (kg <= 50) {
    return {
      label: 'Baixo',
      className: 'result--low',
      recommendations: ['Mantenha esse padrão de deslocamento.', 'Se possível, priorize opções mais sustentáveis.'],
    };
  }

  if (kg <= 100) {
    return {
      label: 'Médio',
      className: 'result--medium',
      recommendations: [
        'Considere transporte público ou compartilhado.',
        'Avalie reduzir a frequência de viagens quando possível.',
      ],
    };
  }

  return {
    label: 'Alto',
    className: 'result--high',
    recommendations: [
      'Considere mudar o meio de transporte para uma opção mais eficiente.',
      'Aumente a ocupação (carona) para diluir emissões por pessoa.',
      'Reavalie rotas e frequência para reduzir a distância total.',
    ],
  };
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
  resultEl.hidden = true;
  resultEl.innerHTML = '';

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
      resultEl.hidden = false;
      resultEl.className = 'result result--message';
      resultEl.textContent = 'Preencha origem, destino e transporte.';
      return;
    }

    const rateKgPerKm = TRANSPORT_RATES[transportKey];
    const emissionKg = calculateEmissionKg({ distanceKm, isRoundTrip, monthlyFrequency, rateKgPerKm });

    if (emissionKg === null || !Number.isFinite(emissionKg)) {
      resultEl.hidden = false;
      resultEl.className = 'result result--message';
      resultEl.textContent = 'Verifique os valores informados.';
      return;
    }

    const perPassenger = Number.isFinite(passengers) && passengers > 0 ? emissionKg / passengers : null;

    const equivalents = calculateEnvironmentalEquivalents(emissionKg);

    const impact = getImpactAnalysis(emissionKg);

    resultEl.hidden = false;
    resultEl.className = `result ${impact?.className || ''}`.trim();

    if (perPassenger === null) {
      resultEl.innerHTML = `
        <div class="result-summary">
          <div class="result-title">Resultado</div>
          <div>Emissão estimada: <strong>${formatKg(emissionKg)}</strong> de CO2.</div>
        </div>

        ${
          equivalents
            ? `
        <div class="result-section" aria-label="Equivalências Ambientais">
          <div class="result-section-title">Equivalências Ambientais</div>
          <ul class="result-list">
            <li>Árvores: <strong>${formatOneDecimal(equivalents.trees_year)}</strong></li>
            <li>Cargas de Smartphone: <strong>${formatRoundedInt(equivalents.smartphone_charge)}</strong></li>
            <li>kWh de energia: <strong>${formatOneDecimal(equivalents.kwh_energy)}</strong></li>
            <li>Km rodados em carro médio: <strong>${formatRoundedInt(equivalents.km_carro_medio)}</strong></li>
          </ul>
        </div>`
            : ''
        }

        ${
          impact
            ? `
        <div class="result-section" aria-label="Análise de Impacto">
          <div class="result-section-title">Análise de Impacto</div>
          <div class="result-impact">Impacto: <strong>${impact.label}</strong></div>
          <ul class="result-list">
            ${impact.recommendations.map((r) => `<li>${r}</li>`).join('')}
          </ul>
        </div>`
            : ''
        }
      `;
      return;
    }

    resultEl.innerHTML = `
      <div class="result-summary">
        <div class="result-title">Resultado</div>
        <div>Emissão estimada: <strong>${formatKg(emissionKg)}</strong> de CO2 (<strong>${formatKg(perPassenger)}</strong> por passageiro).</div>
      </div>

      ${
        equivalents
          ? `
      <div class="result-section" aria-label="Equivalências Ambientais">
        <div class="result-section-title">Equivalências Ambientais</div>
        <ul class="result-list">
          <li>Árvores: <strong>${formatOneDecimal(equivalents.trees_year)}</strong></li>
          <li>Cargas de Smartphone: <strong>${formatRoundedInt(equivalents.smartphone_charge)}</strong></li>
          <li>kWh de energia: <strong>${formatOneDecimal(equivalents.kwh_energy)}</strong></li>
          <li>Km rodados em carro médio: <strong>${formatRoundedInt(equivalents.km_carro_medio)}</strong></li>
        </ul>
      </div>`
          : ''
      }

      ${
        impact
          ? `
      <div class="result-section" aria-label="Análise de Impacto">
        <div class="result-section-title">Análise de Impacto</div>
        <div class="result-impact">Impacto: <strong>${impact.label}</strong></div>
        <ul class="result-list">
          ${impact.recommendations.map((r) => `<li>${r}</li>`).join('')}
        </ul>
      </div>`
          : ''
      }
    `;
  });
}

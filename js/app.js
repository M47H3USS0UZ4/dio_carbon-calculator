import { populateCapitalsSelect, updateTransportRateBadges, bindDistanceAutofill, bindFormSubmit } from './ui.js';

function init() {
  const formEl = document.getElementById('co2Form');
  const originSelect = document.getElementById('origin');
  const destinationSelect = document.getElementById('destination');
  const distanceInput = document.getElementById('distance');
  const resultEl = document.getElementById('emissionResult');

  if (!formEl || !originSelect || !destinationSelect || !distanceInput || !resultEl) return;

  populateCapitalsSelect(originSelect);
  populateCapitalsSelect(destinationSelect);
  updateTransportRateBadges();

  bindDistanceAutofill({ originSelect, destinationSelect, distanceInput });
  bindFormSubmit({ formEl, resultEl });

  const monthlyFrequency = document.getElementById('monthlyFrequency');
  const passengers = document.getElementById('passengers');
  if (monthlyFrequency && !monthlyFrequency.value) monthlyFrequency.value = '1';
  if (passengers && !passengers.value) passengers.value = '1';
}

document.addEventListener('DOMContentLoaded', init);

import { compareModes, toKgFormatted } from "../src/services/emissions.js";
import { haversineKm } from "../src/services/distance.js";

async function loadFactors() {
  const res = await fetch("./src/config/emission-factors.json");
  if (!res.ok) throw new Error(`Erro ao carregar fatores: ${res.statusText}`);
  return res.json();
}

function getOptions() {
  return {
    roundTrip: document.getElementById("roundTrip")?.checked || false,
    passengers: parseInt(
      document.getElementById("passengers")?.value || "1",
      10,
    ),
    flightClass: document.getElementById("flightClass")?.value || "economy",
  };
}

function setResultMessage(msg, type = "message") {
  const el = document.getElementById("emissionResult");
  el.hidden = false;
  el.className = `result result--${type}`;
  el.textContent = msg;
}

function clearResultMessage() {
  const el = document.getElementById("emissionResult");
  el.hidden = true;
  el.textContent = "";
}

function renderChart(results) {
  const ctx = document.getElementById("chart");
  const labels = Object.keys(results);
  const data = Object.values(results).map((g) => g / 1000);
  if (window._chart) window._chart.destroy();
  window._chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "CO₂ (kg)",
          data,
          backgroundColor: ["#228b22", "#22c55e", "#f59e0b", "#ef4444"],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    },
  });
}

function renderSummary(results) {
  const ul = document.getElementById("summary");
  ul.innerHTML = Object.entries(results)
    .map(([m, g]) => `<li>${m}: ${toKgFormatted(g)} kg CO₂</li>`)
    .join("");
}

async function geocodeNominatim(city) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&countrycodes=br&format=json&limit=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.length) return null;
    return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  } catch (err) {
    console.warn("Erro ao geocodificar com Nominatim:", err);
    return null;
  }
}

let isRunning = false;
async function onCalculate() {
  if (isRunning) return;
  isRunning = true;

  clearResultMessage();

  const originName = document.getElementById("origin")?.value.trim();
  const destName = document.getElementById("destination")?.value.trim();
  if (!originName || !destName) {
    setResultMessage("Informe origem e destino.", "message");
    isRunning = false;
    return;
  }

  try {
    setResultMessage("Localizando cidades...", "message");
    const [o, d] = await Promise.all([
      geocodeNominatim(originName),
      geocodeNominatim(destName),
    ]);
    if (!o || !d) {
      setResultMessage(
        "Não foi possível localizar origem ou destino. Tente nomes completos.",
        "message",
      );
      isRunning = false;
      return;
    }

    const km = haversineKm(o, d);
    if (!Number.isFinite(km) || km <= 0) {
      setResultMessage("Erro ao calcular distância.", "message");
      isRunning = false;
      return;
    }

    const factors = await loadFactors();
    const options = getOptions();
    const results = compareModes(km, options, factors);

    renderChart(results);
    renderSummary(results);
    setResultMessage(`Distância estimada: ${Math.round(km)} km`, "low");
  } catch (err) {
    console.error(err);
    setResultMessage("Erro ao processar cálculo. Veja o console.", "message");
  } finally {
    isRunning = false;
  }
}

function init() {
  const btn = document.getElementById("calcBtn");
  btn?.addEventListener("click", onCalculate);
}
document.addEventListener("DOMContentLoaded", init);

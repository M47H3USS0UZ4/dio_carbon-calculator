import { haversineKm } from "../src/services/distance.js";
import { compareModes } from "../src/services/emissions.js";

// Elementos do DOM (Interface)
const btnCalculate = document.getElementById("btnCalculate");
const resultsSection = document.getElementById("resultsSection");
const distanceResult = document.getElementById("distanceResult");
const ctx = document.getElementById("emissionsChart").getContext("2d");

let chartInstance = null; // Para guardar o gráfico e poder atualizar depois

// Função principal ao clicar no botão
btnCalculate.addEventListener("click", async () => {
  // 1. Pegar os valores dos inputs
  const originText = document.getElementById("origin").value;
  const destText = document.getElementById("destination").value;
  const passengers = parseInt(document.getElementById("passengers").value) || 1;
  const isRoundTrip = document.getElementById("roundTrip").checked;
  const flightClass = document.getElementById("flightClass").value;

  // Validação básica
  if (!originText || !destText) {
    alert("Por favor, digite a cidade de origem e destino!");
    return;
  }

  try {
    // Feedback visual de carregamento
    btnCalculate.textContent = "🔍 Buscando rota...";
    btnCalculate.disabled = true;

    // 2. Carregar Configurações (Fatores de Emissão)
    const configResponse = await fetch("src/config/emission-factors.json");
    if (!configResponse.ok)
      throw new Error("Erro ao carregar fatores de emissão.");
    const emissionFactors = await configResponse.json();

    // 3. Geocodificação (Texto -> Coordenadas) via Nominatim
    const originCoords = await getCoordinates(originText);
    const destCoords = await getCoordinates(destText);

    if (!originCoords) throw new Error(`Cidade não encontrada: ${originText}`);
    if (!destCoords) throw new Error(`Cidade não encontrada: ${destText}`);

    // 4. Calcular Distância Real (Haversine)
    const distanceKm = haversineKm(originCoords, destCoords);
    distanceResult.textContent = distanceKm.toFixed(1).replace(".", ",");

    // 5. Calcular Emissões para os 4 Modais
    const options = {
      passengers: passengers,
      roundTrip: isRoundTrip,
      flightClass: flightClass,
    };

    //chama o serviço de cálculo
    const results = compareModes(distanceKm, options, emissionFactors);

    // 6. Exibir Resultados e Gráfico
    resultsSection.classList.remove("hidden");
    renderChart(results);

    // Scroll suave até o resultado
    resultsSection.scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    console.error(error);
    alert(`Ocorreu um erro: ${error.message}`);
  } finally {
    // Restaurar botão
    btnCalculate.textContent = "Calcular Impacto 🍃";
    btnCalculate.disabled = false;
  }
});

// --- Funções Auxiliares ---

// Busca coordenadas na API do OpenStreetMap
async function getCoordinates(query) {
  // Adiciona "Brazil" para priorizar cidades brasileiras se não especificado
  const searchQuery =
    query.toLowerCase().includes("brazil") ||
    query.toLowerCase().includes("brasil")
      ? query
      : `${query}, Brazil`;

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`;

  try {
    const resp = await fetch(url, {
      headers: { "User-Agent": "EcoTrip-Calculator/1.0" },
    });
    const data = await resp.json();

    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    }
    return null;
  } catch (e) {
    console.error("Erro na API Nominatim:", e);
    return null;
  }
}

// Renderiza o gráfico com Chart.js
function renderChart(data) {
  const labels = ["Carro 🚗", "Ônibus 🚌", "Trem 🚆", "Avião ✈️"];

  // Converte para Kg para ficar mais legível no gráfico
  const valuesInKg = [
    data.car / 1000,
    data.bus / 1000,
    data.train / 1000,
    data.flight / 1000,
  ];

  const colors = [
    "#e74c3c", // Carro (Vermelho)
    "#f39c12", // Ônibus (Laranja)
    "#27ae60", // Trem (Verde)
    "#34495e", // Avião (Escuro)
  ];

  // Se já existe um gráfico anterior, destrói para criar o novo (evita bug visual)
  if (chartInstance) {
    chartInstance.destroy();
  }

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Emissão Total de CO₂ (kg)",
          data: valuesInKg,
          backgroundColor: colors,
          borderWidth: 1,
          borderRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              return `${context.raw.toFixed(2)} kg de CO₂`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Kg de CO₂" },
        },
      },
    },
  });
}

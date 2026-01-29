# 🌿 Calculadora EcoTrip — Simulador de Impacto Ambiental para Viagens

[![DIO Bootcamp](https://img.shields.io/badge/DIO-Bootcamp-blue)](https://www.dio.me/)
[![GitHub Copilot](https://img.shields.io/badge/GitHub%20Copilot-Código%20na%20Prática-green)](https://github.com/features/copilot)
[![Tests](https://img.shields.io/badge/tests-26%20passed-success)](tests/)

Projeto desenvolvido para o Bootcamp **"GitHub Copilot — Código na Prática"** da [DIO](https://www.dio.me/).

Aplicação web que compara emissões de CO₂ entre quatro modais de transporte (carro, ônibus, trem e avião) para viagens entre duas cidades brasileiras. Permite simular diferentes cenários (ida/volta, múltiplos passageiros, classe de voo) e visualizar o impacto ambiental através de gráficos interativos.

---

## 🎯 Objetivo do Desafio DIO

Este projeto atende aos requisitos do desafio:
- ✅ Utilização do GitHub Copilot para desenvolvimento acelerado
- ✅ Implementação de funcionalidades práticas (geocodificação, cálculos de emissões)
- ✅ Testes unitários com cobertura completa (26 testes aprovados)
- ✅ Código limpo e documentado
- ✅ Interface responsiva e acessível

---

## ✨ Funcionalidades

- 🌍 **Geocodificação automática** via API Nominatim (OpenStreetMap)
- 📏 **Cálculo de distância** usando fórmula Haversine (great-circle distance)
- 🚗🚌🚆✈️ **Comparação multimodal** de emissões CO₂
- 📊 **Visualização gráfica** com Chart.js (gráfico de barras interativo)
- ⚙️ **Opções configuráveis:**
  - Ida e volta (multiplicador ×2)
  - Número de passageiros (divisão per capita)
  - Classe de voo (econômica/executiva com multiplicador 1.5×)
- 🧪 **Suite de testes** completa com Jest (26 testes unitários + integração)

---

## 🛠️ Tecnologias

- **Frontend:** HTML5 • CSS3 • JavaScript ES6+
- **Gráficos:** Chart.js v4.4.1
- **API:** Nominatim (OpenStreetMap Geocoding)
- **Testes:** Jest (ES Modules)
- **Arquitetura:** Modular (services, utils, config)

---

## 🚀 Como Usar

### Pré-requisitos

- Node.js 16+ (para testes)
- Navegador moderno (Chrome, Firefox, Edge, Safari)

### Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/dio_carbon-calculator.git
cd dio_carbon-calculator

# Instale dependências (para testes)
npm install
```

### Executar a Aplicação

**Opção 1: Live Server (VS Code)**
1. Instale a extensão "Live Server"
2. Clique direito em `index.html` → "Open with Live Server"

**Opção 2: HTTP Server (Node)**
```bash
npx http-server -p 8080 -o
```

A aplicação abrirá em `http://localhost:8080`

### Executar Testes

```bash
# Rodar todos os testes
npm test

# Modo watch (rerun automático)
npm run test:watch

# Gerar relatório de coverage
npm test -- --coverage
```

---

## 📊 Estrutura do Projeto

```
dio_carbon-calculator/
├── index.html              # Página principal
├── css/
│   ├── reset.css          # Reset CSS
│   └── style.css          # Estilos customizados
├── js/
│   ├── comparator-ui.js   # Lógica principal e UI
│   ├── calculator.js      # (legado, não usado)
│   ├── ui.js              # (legado, não usado)
│   ├── routes-data.js     # Capitais brasileiras (fallback)
│   └── config.js          # (legado, não usado)
├── src/
│   ├── config/
│   │   └── emission-factors.json  # Fatores de emissão
│   ├── services/
│   │   ├── distance.js    # Cálculo Haversine
│   │   └── emissions.js   # Cálculo de emissões
│   ├── utils/
│   │   └── format.js      # Formatação de valores
│   └── vendor/
│       └── travel-planner/
│           └── README.md  # Créditos do projeto inspiração
├── tests/
│   ├── distance.test.js   # 6 testes de distância
│   └── emissions.test.js  # 20 testes de emissões
├── package.json
├── jest.config.json
└── README.md
```

---

## ⚙️ Configuração de Emissões

Arquivo: `src/config/emission-factors.json`

```json
{
  "car": { "g_per_km": 171, "per_passenger": true },
  "bus": { "g_per_km": 104, "per_passenger": true },
  "train": { "g_per_km": 41, "per_passenger": true },
  "flight": {
    "g_per_km": 255,
    "rf_factor": 1.9,
    "class_multipliers": { "economy": 1.0, "business": 1.5 },
    "per_passenger": true
  }
}
```

**Notas:**
- `rf_factor`: Radiative forcing factor (1.9) — impacto climático adicional de aviões em alta altitude
- `class_multipliers`: Classe executiva consome ~50% mais recursos por passageiro

---

## 🧪 Testes

### Resultado dos Testes

```
✅ PASS  tests/distance.test.js (6 testes)
✅ PASS  tests/emissions.test.js (20 testes)

Test Suites: 2 passed, 2 total
Tests:       26 passed, 26 total
Time:        ~3.9s
```

### Cobertura

- **distance.js:** 100% (haversineKm)
- **emissions.js:** 100% (calcEmissionsForMode, compareModes, toKgFormatted)
- **Testes de integração:** Cenários completos com múltiplas opções

---

## 📖 Exemplo de Uso

### Cenário: São Paulo → Rio de Janeiro

**Inputs:**
- Origem: `São Paulo`
- Destino: `Rio de Janeiro`
- Passageiros: `2`
- Ida e volta: `✅ Sim`
- Classe de voo: `Executiva`

**Resultados:**
- **Distância:** ~357 km (×2 = 714 km total)
- **Emissões por pessoa:**
  - 🚗 Carro: 61.05 kg CO₂
  - 🚌 Ônibus: 37.13 kg CO₂
  - 🚆 Trem: 14.64 kg CO₂
  - ✈️ Avião: 259.74 kg CO₂ (1.5× maior que econômica)

---

## ⚠️ Limitações Conhecidas

- **Rate Limit Nominatim:** API pública limitada a ~1 req/seg — pode causar delays em múltiplas buscas rápidas
- **Geocodificação:** Funciona melhor com nomes de cidades reconhecidos (ex: "São Paulo" vs "SP")
- **Distância:** Cálculo geodésico (linha reta) difere da distância rodoviária real (~430 km SP-RJ por estrada)

---

## 🗺️ Roadmap

- [ ] Fallback automático para lista de capitais brasileiras
- [ ] Integração de clima (OpenWeatherMap API)
- [ ] Mapa interativo (Leaflet.js)
- [ ] Histórico de buscas (localStorage)
- [ ] Export de resultados (PDF/CSV)
- [ ] Comparação com pegada de carbono média anual

---

## 👥 Créditos

- **Desenvolvimento:** Projeto DIO - Bootcamp GitHub Copilot
- **Inspiração UI/APIs:** [Marilena-C/Travel-Planner_Project1](https://github.com/Marilena-C/Travel-Planner_Project1) (Eco-trip app)
- **APIs Utilizadas:**
  - [Nominatim](https://nominatim.org/) - Geocodificação OpenStreetMap
  - [Chart.js](https://www.chartjs.org/) - Biblioteca de gráficos
- **Fatores de Emissão:** Baseados em médias do setor de transporte brasileiro

---

## 📄 Licença

MIT License - Veja [LICENSE](LICENSE) para detalhes.

---

## 🎓 Sobre o Bootcamp DIO

Este projeto foi desenvolvido como parte do Bootcamp **"GitHub Copilot — Código na Prática"** da [Digital Innovation One (DIO)](https://www.dio.me/), focado em:
- Desenvolvimento acelerado com IA (GitHub Copilot)
- Boas práticas de código limpo
- Testes automatizados
- Documentação técnica

---

**Desenvolvido com 💚 e GitHub Copilot**

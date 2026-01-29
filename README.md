# 🌿 Calculadora EcoTrip — Simulador de Impacto Ambiental

![Status do Projeto](https://img.shields.io/badge/Status-Concluído-brightgreen)
[![DIO Bootcamp](https://img.shields.io/badge/DIO-Bootcamp-blue)](https://www.dio.me/)
[![Tests](https://img.shields.io/badge/Tests-26%20Passed-success)](tests/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

> **Nota:** Este projeto é uma evolução (fork) robusta da calculadora de carbono original, refatorada com Arquitetura Limpa, Testes Unitários e integração de APIs reais.

---

## 📖 Sobre o Projeto

A **Calculadora EcoTrip** é uma aplicação web desenvolvida durante o Bootcamp **"GitHub Copilot - Código na Prática"** da DIO. O objetivo foi transformar um script simples numa aplicação profissional para comparar a pegada de carbono (CO₂) de diferentes meios de transporte (Carro, Autocarro, Comboio e Avião).

Diferente da versão original estática, esta versão utiliza **geocodificação real** e algoritmos precisos para estimar o impacto ambiental de viagens entre quaisquer cidades.

---

## 🚀 Funcionalidades Principais

- 🌍 **Geocodificação Automática:** Integração com a API **Nominatim (OpenStreetMap)** para converter nomes de cidades em coordenadas (Lat/Lon).
- 📏 **Cálculo de Precisão:** Uso da fórmula de **Haversine** para calcular a distância geodésica real.
- ✈️ **Lógica de Voo Avançada:**
  - Considera o **Fator de Forçamento Radiativo (RF)** (impacto extra de emissões em altitude).
  - Diferenciação entre **Classe Económica** e **Executiva** (Business Class emite ~1.5x mais).
- 📊 **Visualização de Dados:** Gráficos interativos gerados com **Chart.js**.
- 🧪 **Confiabilidade:** 100% de cobertura de testes unitários nas lógicas de emissão e distância.

---

## 🛠️ Tecnologias Utilizadas

- **Core:** HTML5, CSS3 (Variáveis CSS & Reset), JavaScript (ES6 Modules).
- **APIs & Libs:**
  - [Nominatim API](https://nominatim.org/) (Geocoding)
  - [Chart.js](https://www.chartjs.org/) (Visualização)
  - [Leaflet](https://leafletjs.com/) (Mapas - preparado para integração)
- **Qualidade & Testes:**
  - [Jest](https://jestjs.io/) (Testes Unitários)
  - GitHub Actions (CI/CD)

---

## 📂 Estrutura do Projeto

A arquitetura foi refatorada para separar responsabilidades:

```bash
dio_carbon-calculator/
├── src/
│   ├── config/       # Configurações (fatores de emissão JSON)
│   ├── services/     # Lógica de negócio (Cálculos de distância e CO2)
│   └── utils/        # Formatadores e utilitários
├── js/               # Controladores de UI e integração com APIs
├── css/              # Estilos responsivos
├── tests/            # Testes automatizados (Jest)
└── index.html        # Entry point
```

## 👥 Créditos

- **Projeto Base (Fork):** [Barata-Ribeiro/dio_carbon-calculator](https://github.com/Barata-Ribeiro/dio_carbon-calculator)
- **Inspiração UI/APIs:** [Marilena-C/Travel-Planner_Project1](https://github.com/Marilena-C/Travel-Planner_Project1) (Eco-trip app)

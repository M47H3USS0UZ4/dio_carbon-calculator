# Calculadora EcoTrip â€” Simulador de Impacto Ambiental para Viagens

Projeto do Bootcamp â€œGitHub Copilot â€” CÃ³digo na PrÃ¡ticaâ€ (DIO). Compara emissÃµes de COâ‚‚ por modal (carro, Ã´nibus, trem, aviÃ£o) entre duas cidades, com opÃ§Ãµes de ida/volta, passageiros e classe de voo, exibindo grÃ¡fico e resumo.

## Funcionalidades

- Entrada de origem e destino (texto livre; geocodificaÃ§Ã£o via Nominatim)
- CÃ¡lculo de distÃ¢ncia geodÃ©sica (Haversine)
- Comparador multimodal com Chart.js
- OpÃ§Ãµes: ida/volta, passageiros, classe do voo (econÃ´mica/executiva)
- Testes unitÃ¡rios (Jest) para distÃ¢ncia e emissÃµes

## Tecnologias

HTML â€¢ CSS â€¢ JavaScript â€¢ Chart.js â€¢ Jest

## InstalaÃ§Ã£o e execuÃ§Ã£o

```bash
npm install
npx http-server .
# ou use Live Server (VS Code) e abra index.html
```

## Testes

```bash
npm test
```

## ConfiguraÃ§Ã£o

Fatores de emissÃ£o: `src/config/emission-factors.json`

- flight inclui `rf_factor` (radiative forcing) e `class_multipliers`:
  - economy: 1.0
  - business: 1.5

## LimitaÃ§Ãµes e prÃ³ximos passos

- Rate limit do Nominatim pode gerar delays; opÃ§Ã£o de fallback com lista de capitais disponÃ­vel.
- IntegraÃ§Ã£o de clima (OpenWeatherMap) e mapa (Leaflet) em roadmap.

## CrÃ©ditos

- Base original: [Barata-Ribeiro/dio_carbon-calculator]
- InspiraÃ§Ã£o/UI e APIs: [Marilena-C/Travel-Planner_Project1]
- Desafio DIO: Calculadora EcoTrip â€” links oficiais no repositÃ³rio.

## LicenÃ§a

MIT


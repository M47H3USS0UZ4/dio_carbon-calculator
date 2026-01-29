## 🧪 GUIA DE TESTES - dio_carbon-calculator

### ⚙️ Pré-Requisitos

Certifique-se de que:

1. O projeto está em: `d:\CalculadoraCO2\dio_carbon-calculator\`
2. Todos os arquivos existem e são acessíveis
3. Você tem um navegador moderno (Chrome, Firefox, Edge)

---

## 🚀 Passo 1: Iniciar Servidor Local

### Opção A: VSCode Live Server (Recomendado)

```
1. Instale a extensão "Live Server" (Ritwick Dey)
2. Clique direito em index.html
3. Selecione "Open with Live Server"
4. Navegador abre automaticamente em http://127.0.0.1:5500/
```

### Opção B: http-server (Node.js)

```bash
cd d:\CalculadoraCO2\dio_carbon-calculator
npx http-server .
# Acesse: http://localhost:8080/
```

### Opção C: Python Built-in

```bash
cd d:\CalculadoraCO2\dio_carbon-calculator
python -m http.server 8000
# Acesse: http://localhost:8000/
```

---

## 📋 Teste 1: Verificar Carregamento da Página

### Passos:

1. Abra `index.html` em um navegador (via servidor local)
2. Abra DevTools (F12)
3. Vá para a aba "Console"

### Esperado:

```
✅ Nenhuma mensagem de erro
✅ Nenhuma linha vermelha
✅ Página renderiza corretamente com:
   - Header com emoji 🌿
   - Form com campos de entrada
   - Botão "Calcular"
   - Canvas vazio para gráfico
   - Lista vazia para resumo
```

### Se houver erro 404:

```
❌ "GET ./src/config/emission-factors.json 404"
→ Significa que o servidor não está na raiz correta
→ Verifique o path do servidor
```

---

## 📋 Teste 2: Handler do Botão "Calcular"

### Passos:

1. Deixe o Console aberto
2. Clique em "Calcular" **SEM** preencher campos
3. Observe a mensagem resultante

### Esperado:

```
✅ Aparece mensagem: "Informe origem e destino."
✅ Nenhum erro no console
✅ Nenhuma requisição ao Nominatim (console.warn não aparece)
```

---

## 📋 Teste 3: Geocodificação + Cálculo Completo

### Passos:

1. Preencha "Origem": `São Paulo`
2. Preencha "Destino": `Rio de Janeiro`
3. Deixe "Ida e volta": ❌ desmarcado
4. Deixe "Passageiros": `1`
5. Deixe "Classe do voo": `Econômica`
6. Clique em "Calcular"
7. Observe por ~2 segundos

### Esperado:

```
Sequência de mensagens:
  → "Localizando cidades..."
  → "Distância estimada: 357 km" (fundo verde, tipo 'low')

Gráfico aparece:
  ✅ 4 barras verticais
  ✅ Labels: car, bus, train, flight
  ✅ Cores diferentes
  ✅ Y-axis: 0 a ~20 kg (aproximado)

Resumo aparece:
  ✅ car: XX.XX kg CO₂
  ✅ bus: XX.XX kg CO₂
  ✅ train: XX.XX kg CO₂
  ✅ flight: XX.XX kg CO₂

Console:
  ✅ Nenhum erro
  ⚠️ Possível: "Erro ao geocodificar com Nominatim" (não é crítico se coordenadas retornam)
```

### Valores Esperados Aproximados (São Paulo → Rio de Janeiro, 357 km, 1 passageiro):

```
car:    61 kg CO₂     (171 g/km × 357 km ÷ 1000)
bus:    37 kg CO₂     (104 g/km × 357 km ÷ 1000)
train:  15 kg CO₂     (41 g/km × 357 km ÷ 1000)
flight: 175 kg CO₂    (255 g/km × 357 km × 1.9 rf_factor × 1.0 class ÷ 1000)
```

---

## 📋 Teste 4: Ida e Volta

### Passos:

1. Preencha "Origem": `São Paulo`
2. Preencha "Destino": `Rio de Janeiro`
3. **Marque** "Ida e volta": ✅
4. Clique em "Calcular"

### Esperado:

```
✅ Valores DOBRAM em relação ao Teste 3
   car:    ~122 kg CO₂  (vs 61)
   bus:    ~74 kg CO₂   (vs 37)
   train:  ~30 kg CO₂   (vs 15)
   flight: ~350 kg CO₂  (vs 175)
```

---

## 📋 Teste 5: Múltiplos Passageiros

### Passos:

1. Preencha "Origem": `São Paulo`
2. Preencha "Destino": `Rio de Janeiro`
3. Desmarque "Ida e volta": ❌
4. **Mude "Passageiros"**: `3`
5. Clique em "Calcular"

### Esperado:

```
✅ Valores DIVIDEM por 3 em relação ao Teste 3
   car:    ~20 kg CO₂   (vs 61)
   bus:    ~12 kg CO₂   (vs 37)
   train:  ~5 kg CO₂    (vs 15)
   flight: ~58 kg CO₂   (vs 175)
```

---

## 📋 Teste 6: Classe de Voo (Business)

### Passos:

1. Preencha "Origem": `São Paulo`
2. Preencha "Destino": `Rio de Janeiro`
3. Desmarque "Ida e volta": ❌
4. Deixe "Passageiros": `1`
5. **Mude "Classe do voo"**: `Executiva`
6. Clique em "Calcular"

### Esperado:

```
✅ Flight aumenta em relação ao Teste 3
   car:    ~61 kg CO₂   (igual)
   bus:    ~37 kg CO₂   (igual)
   train:  ~15 kg CO₂   (igual)
   flight: ~263 kg CO₂  (vs 175) ← aumentou 1.5x (business multiplier)

Cálculo: 255 g/km × 357 km × 1.9 × 1.5 ÷ 1000 = ~263 kg
```

---

## 📋 Teste 7: Debounce (Cliques Múltiplos)

### Passos:

1. Preencha "Origem": `São Paulo`
2. Preencha "Destino": `Rio de Janeiro`
3. Abra DevTools → Network
4. Clique rapidamente 5x em "Calcular"
5. Observe requisições ao Nominatim

### Esperado:

```
✅ Apenas 2 requisições ao nominatim.openstreetmap.org
   (não 10 requisições)

✅ As 5 tentativas subsequentes são ignoradas pelo debounce
   (if (isRunning) return; previne execução simultânea)

✅ Nenhum erro 429 (Too Many Requests)
```

---

## 📋 Teste 8: Cidade Inválida

### Passos:

1. Preencha "Origem": `XyzInvalidCity`
2. Preencha "Destino": `Rio de Janeiro`
3. Clique em "Calcular"

### Esperado:

```
✅ Mensagem: "Não foi possível localizar origem ou destino. Tente nomes completos."
✅ Nenhum erro no console
✅ Nenhum gráfico renderizado
```

---

## 📋 Teste 9: Teste de Cidades Diferentes

### Teste 9a: Brasília → Salvador

```
Esperado: ~1300 km
car:    ~222 kg CO₂
bus:    ~135 kg CO₂
train:  ~53 kg CO₂
flight: ~621 kg CO₂
```

### Teste 9b: Manaus → Fortaleza

```
Esperado: ~2200 km
car:    ~376 kg CO₂
bus:    ~229 kg CO₂
train:  ~90 kg CO₂
flight: ~1054 kg CO₂
```

---

## 📊 Console Expected Output

### Sem Erros:

```
(nenhuma mensagem vermelha)
(possivelmente alguns logs de info, nada crítico)
```

### Com Possíveis Warnings (não são erros):

```
[WARN] Erro ao geocodificar com Nominatim: ...
→ Esperado se Nominatim está indisponível
→ Não afeta cálculo (fallback ainda funciona)
```

### Erros Críticos (se aparecerem, investigar):

```
❌ 404 ./src/config/emission-factors.json
   → Servidor não está na raiz do projeto

❌ SyntaxError: Cannot use import statement outside a module
   → index.html não tem type="module"

❌ ReferenceError: Chart is not defined
   → Chart.js CDN não carregou

❌ ReferenceError: compareModes is not defined
   → Import de ../src/services/emissions.js falhou
```

---

## ✅ CHECKLIST FINAL

- [ ] Página carrega sem erros 404
- [ ] Console está limpo (sem erros)
- [ ] Botão "Calcular" responde ao clique
- [ ] Gráfico Chart.js renderiza
- [ ] Cidades válidas retornam distância correta
- [ ] Ida e volta dobra valores
- [ ] Múltiplos passageiros dividem valores
- [ ] Class Business aumenta flight em 1.5x
- [ ] Debounce previne cliques múltiplos
- [ ] Cidades inválidas mostram mensagem apropriada

---

## 🎯 Se Tudo Passar

**Parabéns! Sua aplicação está funcionando perfeitamente! 🚀**

---

## ❌ Se Algo Falhar

1. **Abra DevTools (F12)**
2. **Vá para Console**
3. **Procure por mensagens de erro em vermelho**
4. **Copie a mensagem completa**
5. **Verifique qual é o erro específico**

Erros comuns:

- **404**: Servidor não na raiz → ajuste o servidor
- **Network error**: Nominatim indisponível → aguarde
- **Module error**: Path import errado → verifique paths
- **Chart error**: CDN não carregou → verifique internet

---

**Data:** 28/01/2026  
**Status:** Pronto para testes  
**Versão:** 1.0

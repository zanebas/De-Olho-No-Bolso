---
name: gestao-financeira-standards
description: >-
  Use this skill when adding features, categories, reports, or modifying transaction
  logic in the De Olho no Bolso financial management miniapp. Ensures BRL currency
  precision, safe DOM rendering, accessibility, and static deployment readiness.
---

# De Olho no Bolso — Skill de Desenvolvimento Financeiro

Esta skill define o fluxo padrão para evoluir ou auditar o miniapp de gestão financeira.

## Quando usar
- Ao adicionar novas categorias de receita ou despesa.
- Ao criar novos gráficos, filtros ou metas de orçamento.
- Ao modificar a persistência em `localStorage` ou exportação/importação CSV/JSON.

## Fluxo de Trabalho

1. **Precisão Monetária (BRL)**:
   - Converta entradas do usuário para centavos inteiros (`Math.round(Number(val) * 100)`) antes de somar ou subtrair.
   - Formate apenas na camada de exibição usando `formatCurrency(cents)`.
2. **Renderização Segura (Sem XSS)**:
   - Construa linhas de tabela, cards e opções usando `document.createElement` e `textContent`.
   - Nunca interpole strings de descrição diretamente em `innerHTML`.
3. **Acessibilidade e Responsividade**:
   - Verifique se novas tabelas usam `.table-wrapper` com `container-type: inline-size` e rótulos `data-label` / CSS `::before` no modo empilhado (`@container (width < 640px)`).
   - Anuncie alterações de estado (lançamento adicionado, removido ou filtro aplicado) em uma região `aria-live="polite"`.
4. **Validação Antes do Deploy**:
   - Sirva localmente (`npx serve .` ou `python3 -m http.server`) e teste:
     - Adição, edição e exclusão de receita/despesa.
     - Filtro por mês, tipo e busca textual.
     - Exportação e importação de backup JSON/CSV.
     - Alternância de tema Claro/Escuro/Sistema.

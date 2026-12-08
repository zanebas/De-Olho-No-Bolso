# De Olho no Bolso — Gestão Financeira Pessoal

Miniapp web gratuito, responsivo e sem dependências para controle financeiro pessoal, desenvolvido com o **Google Antigravity** utilizando **Regra personalizada** e **Skill personalizada**.

> **Projeto online:** [https://zanebas.github.io/De-Olho-No-Bolso/](https://zanebas.github.io/De-Olho-No-Bolso/)

---

## Sobre o Projeto

O **De Olho no Bolso** ajuda a acompanhar entradas, saídas, distribuição de gastos por categoria e meta mensal de forma simples e privada.

## Funcionalidades

- **Painel de indicadores (KPIs)**: Saldo do mês, total de receitas, total de despesas, taxa de economia e meta mensal com barra de progresso.
- **Gráficos em SVG nativo**:
  - Gráfico de rosca com despesas por categoria e percentuais.
  - Gráfico de barras comparando receitas e despesas dos últimos 6 meses.
- **Gestão completa de lançamentos**: Adicionar, editar, excluir, buscar por texto e filtrar por tipo, categoria e ordenação.
- **Backup e exportação**:
  - Exportar lançamentos do mês em **CSV** (compatível com Excel `pt-BR`).
  - Exportar e importar backup completo em **JSON**.
  - Carregar dados de exemplo com 1 clique para testar o painel.
- **Tema Claro / Escuro / Sistema**: Segue a preferência do sistema operacional com alternância manual no menu superior sem flash de tema (FOUC).
- **Acessibilidade**: Elementos semânticos, `<dialog>` e `popover` nativos, navegação por teclado e suporte a leitores de tela.

## Tecnologias Utilizadas

- **HTML5** semântico (`<header>`, `<main>`, `<search>`, `<table>`, `<dialog>`, `popover`)
- **CSS3** moderno (`color-scheme: light dark`, `light-dark()`, `@container` queries, variáveis CSS)
- **JavaScript (ES Modules)** puro, zero dependências externas
- **GitHub Pages** para hospedagem estática gratuita

## Como Executar Localmente

1. Clone este repositório:
   ```bash
   git clone https://github.com/zanebas/De-Olho-No-Bolso.git
   cd De-Olho-No-Bolso
   ```
2. Inicie um servidor HTTP local (ex.: Python):
   ```bash
   python3 -m http.server 8080
   ```
3. Abra `http://localhost:8080` no navegador.


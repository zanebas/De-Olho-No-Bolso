# De Olho no Bolso — Gestão Financeira Pessoal

Miniapp web gratuito, responsivo e sem dependências para controle financeiro pessoal, desenvolvido com o **Google Antigravity** utilizando **Regra personalizada** e **Skill personalizada**.

> **Projeto online:** `https://SEU-USUARIO.github.io/de-olho-no-bolso/` *(atualize após ativar o GitHub Pages)*

---

## Sobre o Projeto

O **De Olho no Bolso** ajuda a acompanhar entradas, saídas, distribuição de gastos por categoria e meta mensal de forma simples e privada. Todos os dados são salvos localmente no navegador (`localStorage`), sem necessidade de servidor ou cadastro.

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

## Customizações do Google Antigravity

Este repositório inclui customizações nativas do Google Antigravity para padronizar o desenvolvimento:

- **Regra personalizada ([`GEMINI.md`](./GEMINI.md))**: Carregada automaticamente no projeto, garantindo interface em `pt-BR`, formatação monetária em Real (`BRL`), arquitetura estática zero-dependências, acessibilidade (WCAG AA) e renderização segura contra XSS.
- **Skill personalizada ([`.agents/skills/gestao-financeira-standards/SKILL.md`](./.agents/skills/gestao-financeira-standards/SKILL.md))**: Define o fluxo padrão para adicionar categorias, relatórios e regras de negócio com cálculos em centavos inteiros e checklist de validação antes do deploy.

## Tecnologias Utilizadas

- **HTML5** semântico (`<header>`, `<main>`, `<search>`, `<table>`, `<dialog>`, `popover`)
- **CSS3** moderno (`color-scheme: light dark`, `light-dark()`, `@container` queries, variáveis CSS)
- **JavaScript (ES Modules)** puro, zero dependências externas
- **GitHub Pages** para hospedagem estática gratuita

## Estrutura do Projeto

```text
├── .agents/
│   └── skills/
│       └── gestao-financeira-standards/
│           └── SKILL.md
├── GEMINI.md
├── README.md
├── index.html
├── styles.css
└── app.js
```

## Como Executar Localmente

1. Clone este repositório:
   ```bash
   git clone https://github.com/SEU-USUARIO/de-olho-no-bolso.git
   cd de-olho-no-bolso
   ```
2. Inicie um servidor HTTP local (ex.: Python):
   ```bash
   python3 -m http.server 8080
   ```
3. Abra `http://localhost:8080` no navegador.

## Publicação Gratuita (GitHub Pages)

1. Suba o código para a branch `main` do seu repositório público no GitHub.
2. Acesse **Settings → Pages**.
3. Em **Branch**, selecione `main` e `/ (root)`, depois clique em **Save**.

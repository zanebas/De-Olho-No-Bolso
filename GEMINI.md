# Regras do Projeto — Miniapp de Gestão Financeira (De Olho no Bolso)

Estas regras orientam o Google Antigravity ao desenvolver e manter este miniapp web de gestão financeira pessoal.

## 1. Idioma, Moeda e Localização
- Toda a interface, mensagens de validação, rótulos e textos de ajuda devem estar em **Português do Brasil (`pt-BR`)**.
- Valores monetários devem ser formatados com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Valores internos devem evitar erros de ponto flutuante (armazenar/calcular em centavos inteiros ou arredondar explicitamente para 2 casas decimais).

## 2. Arquitetura Web Moderna (Zero Dependências)
- Manter o projeto como **aplicação estática pura** (`index.html`, `styles.css`, `app.js` em ES Modules), sem etapa obrigatória de build, permitindo publicação gratuita imediata no GitHub Pages, Vercel ou Firebase Hosting.
- Usar elementos HTML semânticos (`<header>`, `<main>`, `<search>`, `<table>`, `<dialog>`).
- Usar `color-scheme: light dark` com tokens `light-dark(...)` e suporte a alternância manual de tema sem FOUC.

## 3. Acessibilidade e UX
- Nunca depender apenas de cor para indicar receita, despesa ou alerta: combinar ícone, sinal (`+` / `-`) e texto.
- Usar `<dialog>` nativo com `showModal()` para formulários modais e confirmações.
- Garantir contraste mínimo WCAG AA e alvos de toque de pelo menos `44px` em controles interativos.

## 4. Persistência Segura
- Persistir transações, orçamento mensal e preferências no `localStorage` com chave versionada (`financas_facil_v1`).
- Nunca usar `innerHTML` com dados digitados pelo usuário sem sanitização ou criação segura via `textContent` / DOM APIs.

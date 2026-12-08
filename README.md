# De Olho no Bolso — Miniapp de Gestão Financeira Pessoal

Miniapp web gratuito de gestão financeira pessoal desenvolvido com o **Google Antigravity**, incluindo **Regra personalizada** e **Skill personalizada** no projeto.

## Funcionalidades
- **Painel mensal (KPIs)**: Saldo do mês, total de receitas, total de despesas, taxa de economia e meta de gastos com barra de progresso.
- **Gráficos em SVG nativo**:
  - Gráfico de rosca com despesas por categoria e percentuais.
  - Gráfico de barras comparando receitas e despesas dos últimos 6 meses.
- **Lançamentos completos**: Adicionar, editar, excluir, buscar por texto e filtrar por tipo/categoria/ordenação.
- **Backup e Exportação**: Exportar mês em **CSV** (compatível com Excel pt-BR), exportar/importar backup em **JSON** e carregar dados de exemplo.
- **Tema Claro / Escuro / Sistema**: Respeita a preferência do sistema operacional com alternância manual sem flash de tema (FOUC).
- **100% Estático e Privado**: Sem servidor ou banco externo — todos os dados ficam salvos localmente no `localStorage` do navegador.

## Customizações do Google Antigravity neste Projeto
- **Regra personalizada**: [`GEMINI.md`](./GEMINI.md) — Define padrões de localização (`pt-BR` / BRL), arquitetura estática sem build, acessibilidade (WCAG AA, `<dialog>` nativo) e segurança contra XSS.
- **Skill personalizada**: [`.agents/skills/gestao-financeira-standards/SKILL.md`](./.agents/skills/gestao-financeira-standards/SKILL.md) — Guia passo a passo para evoluir categorias, cálculos em centavos inteiros, renderização segura e validação antes do deploy.

## Como executar localmente
```bash
python3 -m http.server 8080
```
Acesse `http://localhost:8080` no navegador.

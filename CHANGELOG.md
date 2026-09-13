# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

> Nota: o repositório tem só o commit inicial vazio (`Initial commit`,
> 2026-09-13). Tudo abaixo existe na árvore de trabalho mas ainda não foi
> commitado — por isso está todo em `[Unreleased]`, sem tag de versão.

## [Unreleased]

### Added

- Canvas visual de planejamento de funil (React Flow) — arrastar/clicar pra
  adicionar etapa, conectar puxando de uma borda até outra, pan/zoom,
  minimapa.
- Paleta com 3 abas fiéis ao Funnelytics: **Sources** (72 fontes de tráfego,
  logo de marca real quando existe), **Pages** (15 miniaturas de página com
  CTA) e **Actions** (22 eventos de conversão em losango colorido). Busca
  por nome dentro de cada aba.
- Múltiplos funis (boards): criar, duplicar, trocar, renomear, excluir.
- Inspector lateral pra editar nome/link/observações da etapa selecionada.
- Export do funil como `.json` e como imagem `.png`; import de `.json`.
- Autopersistência em `localStorage`.
- Server MCP (`mcp/server.ts`) — deixa um agente listar o catálogo e
  criar/editar funil (`create_board`, `add_node`, `connect_nodes`, etc.)
  sem UI.
- Sincronização opcional com pasta em disco via File System Access API
  (`Conectar agente` na toolbar) — o mesmo arquivo que o server MCP
  escreve aparece no app, e vice-versa.
- Identidade visual Bora Automatizar (modo Sistema/App): paleta neutra
  dark-first, azul de marca `#0060F0`, tipografia Sora (empacotada
  localmente, sem CDN).
- Suíte de testes unitários (Vitest) pra store: adicionar nó, conectar
  aresta, cascata de delete, round-trip de export/import, fallback de item
  de catálogo desconhecido.
- Documentação de projeto: `CLAUDE.md`, `MEMORY.md`, `ARCHITECTURE.md`.

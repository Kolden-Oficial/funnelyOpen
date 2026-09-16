# Roadmap

## Feito

- [x] Canvas de funil com React Flow (nós, conexões, pan/zoom, minimapa)
- [x] Paleta com 3 abas — Sources (72), Pages (15), Actions (22) — com busca
- [x] Múltiplos boards (criar/duplicar/trocar/renomear/excluir)
- [x] Home — galeria de todos os funis, ordenada por mais recente
- [x] Inspector de etapa (nome/link/observações) e de conexão (remover)
- [x] Export JSON/PNG, import JSON
- [x] Autopersistência em localStorage
- [x] Server MCP pra agente criar/editar funil
- [x] Sincronização app ↔ pasta em disco (File System Access API)
- [x] Identidade visual Bora Automatizar (Sistema/App)
- [x] Tema claro/escuro/sistema
- [x] Undo/redo + atalhos de teclado (Delete, Cmd/Ctrl+D)
- [x] Excluir conexão (clique + Delete, ou botão no Inspector)
- [x] Organizar — layout automático em camadas
- [x] Testes unitários (store + autoLayout)

## Em andamento

- [ ] App desktop via Tauri (`src-tauri/`) — config escrita (macOS/Windows/
      Linux), mas **nunca compilou**: bloqueado por espaço em disco na
      máquina de dev. Falta: build local verificado, ícone de marca (hoje é
      o placeholder do `tauri init`), CI cross-platform (só tem Mac aqui pra
      testar).
- [ ] Validar manualmente o fluxo "Conectar agente" (picker de pasta) no
      navegador — diálogo nativo do SO, automação não abre. No desktop
      (Tauri) isso deixa de existir (conecta sozinho, sem picker).

## Planejado

Vindo do backlog em `MEMORY.md` — nenhum priorizado ainda:

- [ ] Templates de funil prontos — Daniel mostrou referência real do
      Funnelytics: aba "Strategy" (Lead Magnet, Survey, Webinar, Mini
      Class, Product Sales, Application Funnel) e aba "Performance"
      (Page/Journey/Source Analysis). Fora de escopo por enquanto (a
      "Performance" nem cabe no propósito atual do Funnely) — **confirmar
      com o Daniel** se quer as duas ou só a Strategy antes de construir.

**Não perguntado ainda ao Daniel:** se o server MCP deve virar algo
registrado/documentado formalmente num cliente MCP específico (Claude
Code, outro) ou fica só como instrução de `npm run mcp` no README.

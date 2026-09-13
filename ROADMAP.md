# Roadmap

## Feito

- [x] Canvas de funil com React Flow (nós, conexões, pan/zoom, minimapa)
- [x] Paleta com 3 abas — Sources (72), Pages (15), Actions (22) — com busca
- [x] Múltiplos boards (criar/duplicar/trocar/renomear/excluir)
- [x] Inspector de etapa (nome/link/observações)
- [x] Export JSON/PNG, import JSON
- [x] Autopersistência em localStorage
- [x] Server MCP pra agente criar/editar funil
- [x] Sincronização app ↔ pasta em disco (File System Access API)
- [x] Identidade visual Bora Automatizar (Sistema/App)
- [x] Testes unitários da store

## Em andamento

- [ ] Validar manualmente o fluxo "Conectar agente" (picker de pasta) —
      é um diálogo nativo do SO, automação (Playwright) não consegue abrir/
      escolher pasta nele. Precisa de um clique humano real antes de
      considerar essa ponta 100% verificada.
- [ ] Primeiro commit real — hoje só existe o `Initial commit` vazio; todo
      o trabalho descrito no CHANGELOG está na árvore de trabalho, não
      commitado.

## Planejado

Vindo do backlog em `MEMORY.md` — nenhum priorizado ainda, listar aqui não
é compromisso de ordem, só o que já foi identificado como próximo passo
possível:

- [ ] Templates de funil prontos — Daniel mostrou referência real do
      Funnelytics: aba "Strategy" (Lead Magnet, Survey, Webinar, Mini
      Class, Product Sales, Application Funnel) e aba "Performance"
      (Page/Journey/Source Analysis). Fora de escopo por enquanto (a
      "Performance" nem cabe no propósito atual do Funnely, que é só a
      camada de planejamento visual) — **confirmar com o Daniel** se quer
      as duas ou só a Strategy antes de construir.
- [ ] Undo/redo no canvas
- [ ] Atalhos de teclado (deletar, duplicar nó, etc.)

**Não perguntado ainda ao Daniel:** prioridade entre esses três itens, e
se o server MCP deve virar algo registrado/documentado formalmente num
cliente MCP específico (Claude Code, outro) ou fica só como instrução de
`npm run mcp` no README.

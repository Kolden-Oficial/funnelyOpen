# MEMORY

## Estado atual (2026-09-13)

Init completo e funcional. Vite + React 19 + TypeScript strict + React Flow
+ Zustand. `npm run dev` sobe em `localhost:5173`, `npm run build` gera
`dist/` estático. Server MCP em `mcp/server.ts` (`npm run mcp`).

Paleta com 3 abas fiéis ao Funnelytics — Sources (72 fontes de tráfego reais,
logo de marca quando existe), Pages (15 miniaturas de página) e Actions (22
eventos de conversão em losango). Ver `[[CLAUDE]]` pro catálogo completo e
decisões de ícone.

Funciona de ponta a ponta, testado no browser via Playwright:
- Arrastar etapa da paleta pro canvas, ou clicar pra soltar no centro
- Conectar etapas puxando de uma borda até outra (seta com marcador)
- Selecionar etapa → editar nome/link/observações no Inspector → deletar
- Múltiplos boards (funis): criar, duplicar, trocar, excluir
- Export/import de board como `.json`, export do canvas como `.png`
- Autopersiste em `localStorage` (zustand `persist`)
- Seletor de tema claro/escuro/sistema na toolbar (`useTheme`), persiste
  escolha, aplica antes do primeiro paint (script inline no `index.html`,
  evita flash de tema errado)
- Conectar pasta em disco (File System Access API) pra sincronizar com o
  server MCP — testado ponta a ponta do lado do server (create_board →
  add_node ×2 → connect_nodes → get_board → list_boards → delete_board, tudo
  passou); o lado do picker de pasta no browser **não** foi testado via
  automação (é um diálogo nativo do SO, Playwright não consegue abrir/
  escolher pasta nele) — precisa de um clique humano pra validar essa ponta.

5 testes unitários em `funnelStore.test.ts` cobrem: adicionar nó (com
catálogo novo), conectar aresta, cascata de delete, round-trip de
export/import, fallback de item de catálogo desconhecido.

## Decisões e gotchas — ver `[[CLAUDE]]` pra lista cravada

- `tsc -b` sem `noEmit: true` esparrama `.js`/`.d.ts` dentro de `src/` e
  cria `vite.config.js` no root — corrigido, mas se algum tsconfig novo
  for adicionado ao projeto, lembrar de repetir a flag.
- Seleção de nó: usar sempre `useFunnelStore(s => s.selectedNodeId)`,
  nunca o `selected` do `NodeProps` do React Flow.
- `jsdom` mais recente (30.x) exige Node ≥22.22 — pinado em 29.1.1 pra
  bater com o Node instalado (22.19). Revisar se atualizar o Node.
- **Nunca** puxar `@edusites/icons` (ou lib de ícone parecida com resolução
  dinâmica via `import.meta.glob`) pro bundle do cliente sem checar o
  `npm run build` depois — jogou 2.4MB mortos num chunk `icones-*.js` (o
  fallback monolítico da lib, nunca baixado em runtime mas polui o dist).
  Ícones sem par em `@icons-pack/react-simple-icons` (LinkedIn, Salesforce,
  Slack, Amazon) foram vendorizados como path SVG puro em
  `src/components/nodes/brandIcons.tsx` — zero dependência de runtime.
- Disco da máquina está apertado (~2GB livre de 228GB) — `eslint`/`vitest`
  já deram `ENOSPC` uma vez de forma transiente. Não é nada do projeto
  (`node_modules` é só 295MB); avisar o Daniel se voltar a acontecer.
- `mcp/catalogIds.ts` é gerado a partir de `src/components/nodes/catalog.ts`
  (só id/label/group/category, sem ícone) porque o server MCP roda em Node
  puro e catalog.ts importa PNG/componentes de ícone que não existem fora de
  um bundler. **Se mudar o catálogo da app, regenerar esse arquivo** (o
  regex usado está no histórico da sessão que criou isso — dá pra refazer
  fácil, é só extrair `{category,id,label,group}` de cada entrada).

## Próximos passos (não construídos ainda, YAGNI até pedir)

- Undo/redo (zundo ou history manual)
- Templates de funil prontos — Daniel já mostrou referência do Funnelytics:
  aba "Strategy" (Lead Magnet, Survey, Webinar, Mini Class, Product Sales,
  Application Funnel) e aba "Performance" (Page/Journey/Source Analysis)
- Atalhos de teclado (delete, duplicar nó, etc.)
- Validar manualmente o fluxo "Conectar agente" (picker de pasta) num
  clique real — automação não cobre isso

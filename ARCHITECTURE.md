# Funnely — Arquitetura

Ferramenta visual pra desenhar fluxo de funil (tráfego → landing → checkout →
upsell...) num canvas, pensada pra abrir numa call e montar o funil junto
com o cliente. Uso pessoal: sem login, sem backend, sem multi-tenant.

## Stack e por quê

| Camada | Escolha | Por quê |
|---|---|---|
| Build/dev | **Vite** | App é uma SPA client-only, sem SSR/rotas de servidor — Vite dá dev server instantâneo e build estático sem a complexidade de runtime do Next.js, que aqui seria peso morto. |
| UI | **React 19 + TypeScript strict** | Ecossistema com a melhor lib de canvas de nós/arestas (React Flow). Strict mode com `exactOptionalPropertyTypes` e `noUncheckedIndexedAccess` pega bug de estado indefinido antes do runtime. |
| Canvas | **@xyflow/react (React Flow) v12** | É a lib de referência pra canvas de nós conectados por aresta em React — pan/zoom, handles, minimap, seleção, tudo pronto e testado em produção por muita gente. Reimplementar isso a mão não se justifica. |
| Estado | **Zustand** | Store única (boards + seleção) sem boilerplate de Context/reducer. `persist` middleware grava em `localStorage` — não tem servidor pra guardar em outro lugar. |
| Estilo | **CSS puro com custom properties** | App pequeno (uma paleta de cores dark, poucos componentes). Tailwind adicionaria uma dependência de build sem ganho real aqui; tokens em `:root` dão controle exato de cor/espaçamento pro padrão editorial/dark. |
| Ícones | **lucide-react** + **@icons-pack/react-simple-icons** + 4 paths vendorizados | Lucide cobre os genéricos (page/action). Simple-icons cobre ~20 marcas reais (Facebook, Google...). LinkedIn/Salesforce/Slack/Amazon não existem em nenhuma lib de logo mantida (removidas por política de marca em algum momento) — path SVG copiado uma vez em `brandIcons.tsx`, zero dependência de runtime pra 4 ícones. |
| Export PNG | **html-to-image** | Serializa o canvas em imagem no client, sem precisar de servidor de renderização. |
| Testes | **Vitest** | Mesmo motor do Vite (config e transform compartilhados), zero config extra. |
| Automação | **MCP server em Node puro** (`@modelcontextprotocol/sdk`) | Deixa um agente criar/editar funil sem UI. Node 22 roda `.ts` nativo (type-stripping) — sem build step, sem `tsx` como dependência. |
| Sincronização app↔agente | **File System Access API** | O app e o server MCP apontam pra mesma pasta em disco; nenhum dos dois precisa de servidor HTTP novo. Só Chrome/Edge — Safari/Firefox continuam funcionando só com localStorage (a app detecta e esconde o botão). |

### O que NÃO tem, de propósito

- **Sem backend HTTP, sem DB, sem auth.** O board vive no `localStorage` do
  navegador por padrão, se exporta/importa como `.json`, e opcionalmente
  sincroniza com uma pasta em disco (pro MCP) — tudo sem servidor de rede.
- **Sem Docker.** Não existe processo de servidor pra containerizar — é uma
  SPA estática. Deploy é `npm run build` + subir a pasta `dist/` em
  qualquer host estático (Vercel/Netlify/Cloudflare Pages), ou nem isso:
  dá pra rodar só localmente. O server MCP roda à parte (`npm run mcp`),
  não faz parte do deploy do site.
- **Sem forecast/analytics** (as outras duas camadas do Funnelytics). Fora
  de escopo — isso aqui é só a camada de planejamento visual.

Se algum dia isso virar produto multi-usuário, essas peças entram: auth,
Postgres pros boards, RLS por usuário, Docker pro deploy. Não antes disso.

## Automação via MCP

`mcp/server.ts` expõe pro agente: `list_catalog_items`, `list_boards`,
`get_board`, `create_board`, `rename_board`, `delete_board`, `add_node`,
`connect_nodes`. Ele lê/escreve boards como `.json` em `~/.funnely/boards/`
— o MESMO formato de arquivo que `Toolbar.tsx` exporta/importa.

O app web sincroniza com essa pasta via **File System Access API**
(`src/lib/folderSync.ts` + `src/hooks/useFolderSync.ts`): usuário clica
"Conectar agente" na toolbar, escolhe a pasta uma vez (o handle persiste no
IndexedDB pras próximas sessões), e a partir daí o app faz polling a cada 4s
pra pegar boards novos/alterados pelo agente, e escreve de volta qualquer
mudança feita no canvas. Sem pasta conectada, nada muda — localStorage
continua sendo a única fonte.

Rodar o server: `npm run mcp` (stdio). Registrar num cliente MCP (Claude
Code, etc.) apontando pro comando `node mcp/server.ts` com cwd nesse repo.

## Como rodar

```bash
npm install     # também configura o git hook de pre-commit
npm run dev     # http://localhost:5173
npm run build   # gera dist/
npm run test    # vitest
npm run lint    # eslint
npm run typecheck
npm run mcp     # server MCP (stdio) — pra um agente criar/editar funil
```

Sem `.env` — não tem nenhum segredo ou serviço externo configurável.

## Estrutura

```
src/
  types/funnel.ts        tipos de domínio (StepData, FunnelBoard, FunnelFile)
  store/funnelStore.ts    estado global (boards, nodes, edges, seleção) + persist
  components/
    Toolbar.tsx           nome do board, trocar/criar/duplicar/excluir, import/export, conectar pasta
    Palette.tsx           3 abas (Sources/Pages/Actions), busca, grid por grupo
    Canvas.tsx            wrapper do React Flow (drop, connect, viewport)
    NodeInspector.tsx      painel de edição da etapa selecionada
    nodes/
      catalog.ts          catálogo completo: 72 sources + 15 pages + 22 actions
      brandIcons.tsx       4 logos vendorizadas (sem lib de ícone dinâmica)
      ItemVisual.tsx       SourceBadge / PageThumb / ActionDiamond (visual por categoria)
      StepNode.tsx        nó do canvas — despacha pra um dos 3 visuais acima
  lib/
    export.ts             download de PNG/JSON, leitura de JSON importado
    id.ts                 geração de id (crypto.randomUUID nativo)
    folderSync.ts          File System Access API: ler/escrever boards na pasta
    handleDb.ts            persiste o handle da pasta escolhida no IndexedDB
  hooks/
    useFolderSync.ts       liga folderSync.ts na store (polling, merge, escrita)
mcp/
  server.ts                server MCP (tools: list/create/get board, add_node, connect_nodes)
  store.ts                 leitura/escrita dos arquivos ~/.funnely/boards/*.json
  catalogIds.ts             cópia derivada (id/label/group) do catálogo, pro Node puro
```

Cada board é uma "página" independente (um funil), guardado em
`FunnelBoard` dentro do array `boards` da store. Trocar de funil é só
trocar `currentBoardId` — não remonta o React Flow do zero graças à
`key={board.id}` no componente.

## Decisões de segurança

Superfície de ataque real aqui é quase zero — client puro, sem rede, sem
dado de terceiro:

- Import de JSON valida o formato (`format === "funnely-board"`) antes de
  aceitar, e nunca usa `eval`/`Function` — é `JSON.parse` puro.
- Nenhuma dependência de rede em runtime (fontes, ícones, tudo empacotado
  no bundle). Um funil aberto numa call com wifi ruim continua funcionando.
- Zero dependência com histórico de CVE relevante nas versões pinadas
  (checado no init via `npm view` contra o registro no momento da escolha).
- File System Access API: o browser pede permissão explícita (picker
  nativo) pra pasta escolhida, escopada só a ela — não dá acesso ao resto
  do disco. O server MCP roda localmente com os mesmos privilégios do
  usuário que o invoca (sem sandboxing extra) — é uma ferramenta pra rodar
  na sua própria máquina, não pra expor a terceiros.

## Git hooks

`scripts/git-hooks/pre-commit` roda `typecheck` + `lint` antes de cada
commit. `postinstall` aponta `core.hooksPath` pra essa pasta — sem husky,
é um hook só, não justifica a dependência.

#!/usr/bin/env node
// Server MCP do Funnely: deixa um agente listar o catálogo de etapas, criar
// boards, adicionar nós e conectá-los — escrevendo nos mesmos arquivos JSON
// (~/.funnely/boards/*.json) que o app web lê via File System Access API.
// Rodar: `npm run mcp` (Node executa .ts nativo, sem build step).
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CATALOG_IDS, isValidCatalogId, type NodeCategory } from "./catalogIds.ts";
import {
  boardsDir,
  deleteBoard,
  emptyBoard,
  isStepRecord,
  listBoards,
  makeId,
  readBoard,
  writeBoard,
} from "./store.ts";

const server = new McpServer({ name: "funnely", version: "0.1.0" });

function text(value: unknown) {
  return {
    content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }],
  };
}

function errorText(message: string) {
  return { content: [{ type: "text" as const, text: message }], isError: true };
}

const categorySchema = z.enum(["source", "page", "action", "ai", "social"]);
const areaColorSchema = z.enum(["blue", "green", "amber", "rose", "violet", "slate"]);

server.registerTool(
  "list_catalog_items",
  {
    title: "Listar etapas do catálogo",
    description:
      "Lista os tipos de etapa disponíveis (source = origem de tráfego, page = página, action = evento de conversão, ai = LLM, bloco de IA, automação ou banco de dados, social = formato de rede social como Instagram Stories, ou blog) com id, label e grupo. Use o `id` retornado em add_node.",
    inputSchema: { category: categorySchema.optional() },
  },
  async ({ category }) => {
    const items = category ? CATALOG_IDS.filter((i) => i.category === category) : CATALOG_IDS;
    return text(items);
  },
);

server.registerTool(
  "list_boards",
  {
    title: "Listar funis",
    description: "Lista os funis (boards) salvos, com contagem de etapas, áreas, notas e edges.",
    inputSchema: {},
  },
  async () => {
    const boards = await listBoards();
    return text(
      boards.map((b) => ({
        id: b.id,
        name: b.name,
        updatedAt: b.updatedAt,
        nodes: b.nodes.filter(isStepRecord).length,
        areas: b.nodes.filter((n) => n.type === "area").length,
        notes: b.nodes.filter((n) => n.type === "note").length,
        edges: b.edges.length,
      })),
    );
  },
);

server.registerTool(
  "get_board",
  {
    title: "Ver um funil completo",
    description:
      'Retorna o board inteiro em JSON: etapas (type "step"), áreas (type "area", com título, cor e width/height), notas (type "note", com texto), edges e posições.',
    inputSchema: { boardId: z.string() },
  },
  async ({ boardId }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    return text(board);
  },
);

server.registerTool(
  "create_board",
  {
    title: "Criar funil novo",
    description: "Cria um funil vazio com o nome dado e retorna o id dele.",
    inputSchema: { name: z.string().min(1) },
  },
  async ({ name }) => {
    const board = emptyBoard(name);
    await writeBoard(board);
    return text({ boardId: board.id, name: board.name });
  },
);

server.registerTool(
  "rename_board",
  {
    title: "Renomear funil",
    inputSchema: { boardId: z.string(), name: z.string().min(1) },
  },
  async ({ boardId, name }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    board.name = name;
    board.updatedAt = new Date().toISOString();
    await writeBoard(board);
    return text({ ok: true });
  },
);

server.registerTool(
  "delete_board",
  {
    title: "Excluir funil",
    inputSchema: { boardId: z.string() },
  },
  async ({ boardId }) => {
    const ok = await deleteBoard(boardId);
    return ok ? text({ ok: true }) : errorText(`Board "${boardId}" não encontrado.`);
  },
);

server.registerTool(
  "add_node",
  {
    title: "Adicionar etapa a um funil",
    description:
      "Adiciona uma etapa (source/page/action/ai/social) a um board existente. `itemId` precisa ser um id válido de list_catalog_items pra essa `category`. Se `x`/`y` não vierem, posiciona automaticamente.",
    inputSchema: {
      boardId: z.string(),
      category: categorySchema,
      itemId: z.string(),
      label: z.string().optional(),
      notes: z.string().optional(),
      url: z.string().optional(),
      x: z.number().optional(),
      y: z.number().optional(),
    },
  },
  async ({ boardId, category, itemId, label, notes, url, x, y }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    if (!isValidCatalogId(category as NodeCategory, itemId)) {
      return errorText(
        `Item "${itemId}" não existe em "${category}". Use list_catalog_items pra ver os ids válidos.`,
      );
    }
    const catalogEntry = CATALOG_IDS.find((i) => i.category === category && i.id === itemId)!;
    const count = board.nodes.filter(isStepRecord).length;
    const nodeId = makeId();
    board.nodes.push({
      id: nodeId,
      type: "step",
      position: { x: x ?? 120 + (count % 5) * 220, y: y ?? 120 + Math.floor(count / 5) * 160 },
      data: {
        category: category as NodeCategory,
        itemId,
        label: label ?? catalogEntry.label,
        notes: notes ?? "",
        url: url ?? "",
      },
    });
    board.updatedAt = new Date().toISOString();
    await writeBoard(board);
    return text({ nodeId });
  },
);

server.registerTool(
  "add_area",
  {
    title: "Adicionar área a um funil",
    description:
      'Adiciona uma área (frame): retângulo de fundo com título e cor pra agrupar etapas, tipo "Pesquisa" ou "Produção". x/y é o canto de cima à esquerda. Etapas cujo centro cai dentro do retângulo andam junto quando a área é arrastada no app. Áreas não têm conexão.',
    inputSchema: {
      boardId: z.string(),
      title: z.string(),
      color: areaColorSchema.optional(),
      x: z.number(),
      y: z.number(),
      width: z.number().min(200).optional(),
      height: z.number().min(120).optional(),
    },
  },
  async ({ boardId, title, color, x, y, width, height }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    const nodeId = makeId();
    board.nodes.push({
      id: nodeId,
      type: "area",
      position: { x, y },
      width: width ?? 520,
      height: height ?? 340,
      data: { title, color: color ?? "blue" },
    });
    board.updatedAt = new Date().toISOString();
    await writeBoard(board);
    return text({ nodeId });
  },
);

server.registerTool(
  "add_note",
  {
    title: "Adicionar nota a um funil",
    description: "Adiciona um texto solto no canvas, pra explicar um trecho do fluxo. Notas não têm conexão.",
    inputSchema: { boardId: z.string(), text: z.string().min(1), x: z.number(), y: z.number() },
  },
  async ({ boardId, text: noteText, x, y }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    const nodeId = makeId();
    board.nodes.push({ id: nodeId, type: "note", position: { x, y }, data: { text: noteText } });
    board.updatedAt = new Date().toISOString();
    await writeBoard(board);
    return text({ nodeId });
  },
);

server.registerTool(
  "connect_nodes",
  {
    title: "Conectar duas etapas",
    description:
      "Cria uma seta de sourceNodeId para targetNodeId dentro do mesmo board. Só liga etapas: áreas e notas não aceitam seta.",
    inputSchema: { boardId: z.string(), sourceNodeId: z.string(), targetNodeId: z.string() },
  },
  async ({ boardId, sourceNodeId, targetNodeId }) => {
    const board = await readBoard(boardId);
    if (!board) return errorText(`Board "${boardId}" não encontrado.`);
    const ids = new Set(board.nodes.map((n) => n.id));
    if (!ids.has(sourceNodeId) || !ids.has(targetNodeId)) {
      return errorText("sourceNodeId ou targetNodeId não existe nesse board.");
    }
    const stepIds = new Set(board.nodes.filter(isStepRecord).map((n) => n.id));
    if (!stepIds.has(sourceNodeId) || !stepIds.has(targetNodeId)) {
      return errorText("Seta só liga etapas. Áreas e notas não têm conexão.");
    }
    const edgeId = makeId();
    board.edges.push({ id: edgeId, source: sourceNodeId, target: targetNodeId });
    board.updatedAt = new Date().toISOString();
    await writeBoard(board);
    return text({ edgeId });
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
process.stderr.write(`Funnely MCP server rodando (boards em ${boardsDir()})\n`);

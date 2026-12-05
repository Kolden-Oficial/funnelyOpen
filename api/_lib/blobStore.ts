// Funis no Vercel Blob, privados (só o token do projeto lê). Um arquivo por
// funil, no mesmo formato do "Exportar JSON" do app (FunnelFile). Apagar deixa
// uma lápide em funnely/deleted/<id>: é ela que avisa o app pra tirar o funil
// do navegador. Funil que só sumiu da lista nunca é apagado do navegador.
import { del, get, list, put } from "@vercel/blob";
import type { BoardStore, ToolBoard } from "../../shared/boardTools.js";

const BOARDS = "funnely/boards/";
const DELETED = "funnely/deleted/";
const FILE_VERSION = 2;

interface FunnelFile {
  format: "funnely-board";
  version: number;
  board: ToolBoard;
}

const boardPath = (id: string) => `${BOARDS}${id}.json`;
const deletedPath = (id: string) => `${DELETED}${id}.json`;

async function listBlobs(prefix: string): Promise<{ pathname: string; uploadedAt: Date }[]> {
  const blobs: { pathname: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, limit: 1000, ...(cursor ? { cursor } : {}) });
    blobs.push(...page.blobs.map((b) => ({ pathname: b.pathname, uploadedAt: b.uploadedAt })));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

async function listPaths(prefix: string): Promise<string[]> {
  return (await listBlobs(prefix)).map((b) => b.pathname);
}

function idFromPath(path: string, prefix: string): string {
  return path.slice(prefix.length).replace(/\.json$/, "");
}

export async function readBoard(id: string): Promise<ToolBoard | null> {
  const result = await get(boardPath(id), { access: "private", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  try {
    const file = JSON.parse(await new Response(result.stream).text()) as FunnelFile;
    return file?.format === "funnely-board" && file.board ? file.board : null;
  } catch {
    return null;
  }
}

export async function writeBoard(board: ToolBoard): Promise<void> {
  const file: FunnelFile = { format: "funnely-board", version: FILE_VERSION, board };
  await put(boardPath(board.id), JSON.stringify(file), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  // Funil salvo de novo depois de apagado: a lápide deixa de valer. Apagar
  // o que não existe não dá erro, e assim não gasta um list a cada salvamento.
  await del(deletedPath(board.id));
}

export async function listBoards(): Promise<ToolBoard[]> {
  const ids = (await listPaths(BOARDS)).map((p) => idFromPath(p, BOARDS));
  const boards = await Promise.all(ids.map(readBoard));
  return boards
    .filter((b): b is ToolBoard => b !== null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export interface Tombstone {
  id: string;
  deletedAt: string;
}

/** Funis apagados e quando (a data da lápide vem do próprio list, sem ler o arquivo). */
export async function tombstones(): Promise<Tombstone[]> {
  return (await listBlobs(DELETED)).map((b) => ({
    id: idFromPath(b.pathname, DELETED),
    deletedAt: new Date(b.uploadedAt).toISOString(),
  }));
}

export async function deleteBoard(id: string): Promise<boolean> {
  const existed = (await listPaths(boardPath(id))).length > 0;
  if (existed) await del(boardPath(id));
  await put(deletedPath(id), JSON.stringify({ id, deletedAt: new Date().toISOString() }), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
  return existed;
}

export const blobStore: BoardStore = { listBoards, readBoard, writeBoard, deleteBoard };

/** Formato mínimo pra aceitar um funil vindo do app ou de um agente. */
export function asBoard(value: unknown, id: string): ToolBoard | null {
  const raw = (value as { board?: unknown })?.board ?? value;
  const b = raw as Partial<ToolBoard> | null;
  if (!b || typeof b !== "object") return null;
  if (b.id !== id || typeof b.name !== "string" || typeof b.updatedAt !== "string") return null;
  if (!Array.isArray(b.nodes) || !Array.isArray(b.edges)) return null;
  return {
    id: b.id,
    name: b.name,
    createdAt: typeof b.createdAt === "string" ? b.createdAt : b.updatedAt,
    updatedAt: b.updatedAt,
    nodes: b.nodes,
    edges: b.edges,
    viewport: b.viewport ?? null,
  };
}

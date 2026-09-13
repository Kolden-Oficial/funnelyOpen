// Ponte entre o board da store e a pasta em disco (~/.funnely/boards por
// convenção, mas o usuário escolhe onde) que o server MCP também lê/escreve.
// File System Access API é Chrome/Edge only — degrade graciosamente quando
// não suportado (localStorage continua funcionando normalmente).
import type { FunnelBoard, FunnelFile } from "../types/funnel";
import { clearFolderHandle, loadFolderHandle, saveFolderHandle } from "./handleDb";

export function isFolderSyncSupported(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export async function pickFolder(): Promise<FileSystemDirectoryHandle> {
  const handle = await window.showDirectoryPicker({ id: "funnely-boards", mode: "readwrite" });
  await saveFolderHandle(handle);
  return handle;
}

export async function restoreFolder(): Promise<FileSystemDirectoryHandle | null> {
  return loadFolderHandle();
}

export async function forgetFolder(): Promise<void> {
  await clearFolderHandle();
}

export async function hasReadWritePermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  return (await handle.queryPermission({ mode: "readwrite" })) === "granted";
}

/** Só funciona chamado a partir de um gesto do usuário (clique) — browsers exigem isso pra reconceder permissão. */
export async function requestReadWritePermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  return (await handle.requestPermission({ mode: "readwrite" })) === "granted";
}

export async function readBoardsFromFolder(
  handle: FileSystemDirectoryHandle,
): Promise<FunnelBoard[]> {
  const boards: FunnelBoard[] = [];
  for await (const [name, entry] of handle.entries()) {
    if (entry.kind !== "file" || !name.endsWith(".json")) continue;
    try {
      const file = await (entry as FileSystemFileHandle).getFile();
      const parsed = JSON.parse(await file.text()) as FunnelFile;
      if (parsed?.format === "funnely-board" && parsed.board) boards.push(parsed.board);
    } catch {
      // arquivo corrompido ou não é um board nosso — ignora
    }
  }
  return boards;
}

export async function writeBoardToFolder(
  handle: FileSystemDirectoryHandle,
  board: FunnelBoard,
): Promise<void> {
  const fileHandle = await handle.getFileHandle(`${board.id}.json`, { create: true });
  const writable = await fileHandle.createWritable();
  const file: FunnelFile = { format: "funnely-board", version: 1, board };
  await writable.write(JSON.stringify(file, null, 2));
  await writable.close();
}

export async function removeBoardFromFolder(
  handle: FileSystemDirectoryHandle,
  boardId: string,
): Promise<void> {
  try {
    await handle.removeEntry(`${boardId}.json`);
  } catch {
    // já não existia — tudo bem
  }
}

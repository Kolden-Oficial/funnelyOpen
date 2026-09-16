import { useCallback, useEffect, useRef, useState } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { useFunnelStore } from "../store/funnelStore";
import type { FunnelBoard } from "../types/funnel";
import {
  folderLabel,
  hasReadWritePermission,
  isFolderSyncSupported,
  pickFolder,
  readBoardsFromFolder,
  requestReadWritePermission,
  restoreFolder,
  forgetFolder as forgetFolderHandle,
  writeBoardToFolder,
  type FolderHandle,
} from "../lib/folderSync";

export type FolderSyncStatus = "unsupported" | "disconnected" | "needs-permission" | "connected";

const POLL_MS = 4000;

/**
 * Sincroniza a store com uma pasta em disco (a mesma que o server MCP lê e
 * escreve) — pra um agente criar/editar funil e ele aparecer aqui sozinho.
 * Sem pasta conectada, tudo continua funcionando só com localStorage.
 */
export function useFolderSync() {
  const [status, setStatus] = useState<FolderSyncStatus>(() =>
    isFolderSyncSupported() ? "disconnected" : "unsupported",
  );
  const [folderName, setFolderName] = useState<string | null>(null);
  const handleRef = useRef<FolderHandle | null>(null);
  // Último updatedAt que a gente leu/escreveu por board — evita reescrever
  // ou reimportar em loop o que acabamos de sincronizar.
  const syncedAtRef = useRef<Map<string, string>>(new Map());
  const trackedIdsRef = useRef<Set<string>>(new Set());

  const mergeIntoStore = useCallback((diskBoards: FunnelBoard[]) => {
    useFunnelStore.setState((s) => {
      const byId = new Map(s.boards.map((b) => [b.id, b]));
      for (const disk of diskBoards) {
        const local = byId.get(disk.id);
        if (!local || disk.updatedAt > local.updatedAt) byId.set(disk.id, disk);
      }
      return { boards: [...byId.values()] };
    });
  }, []);

  const initialSync = useCallback(
    async (handle: FolderHandle) => {
      const diskBoards = await readBoardsFromFolder(handle);
      trackedIdsRef.current = new Set(diskBoards.map((b) => b.id));
      for (const b of diskBoards) syncedAtRef.current.set(b.id, b.updatedAt);
      mergeIntoStore(diskBoards);

      // Primeira conexão: manda pra pasta os boards que só existiam localmente.
      const diskIds = trackedIdsRef.current;
      for (const b of useFunnelStore.getState().boards) {
        if (!diskIds.has(b.id)) {
          await writeBoardToFolder(handle, b);
          syncedAtRef.current.set(b.id, b.updatedAt);
          trackedIdsRef.current.add(b.id);
        }
      }
    },
    [mergeIntoStore],
  );

  const poll = useCallback(async (handle: FolderHandle) => {
    const diskBoards = await readBoardsFromFolder(handle);
    const diskIds = new Set(diskBoards.map((b) => b.id));

    // Board que o agente criou agora (não veio de nenhuma sincronização
    // anterior) — troca pra ele, pra aparecer na tela sem o usuário caçar
    // no dropdown.
    const newlyCreated = diskBoards.filter((b) => !trackedIdsRef.current.has(b.id));

    mergeIntoStore(diskBoards);
    for (const b of diskBoards) syncedAtRef.current.set(b.id, b.updatedAt);

    if (newlyCreated.length > 0) {
      useFunnelStore.setState({ currentBoardId: newlyCreated[newlyCreated.length - 1]!.id });
    }

    // Arquivo sumiu (apagado por outro processo) — some do app também.
    const goneIds = [...trackedIdsRef.current].filter((id) => !diskIds.has(id));
    if (goneIds.length > 0) {
      useFunnelStore.setState((s) => {
        const remaining = s.boards.filter((b) => !goneIds.includes(b.id));
        if (remaining.length === 0) return s; // nunca fica sem nenhum board
        const currentBoardId = goneIds.includes(s.currentBoardId)
          ? remaining[0]!.id
          : s.currentBoardId;
        return { boards: remaining, currentBoardId };
      });
    }
    trackedIdsRef.current = diskIds;

    // Manda pro disco o que mudou localmente desde a última sincronização.
    for (const b of useFunnelStore.getState().boards) {
      if (syncedAtRef.current.get(b.id) !== b.updatedAt) {
        await writeBoardToFolder(handle, b);
        syncedAtRef.current.set(b.id, b.updatedAt);
        trackedIdsRef.current.add(b.id);
      }
    }
  }, [mergeIntoStore]);

  useEffect(() => {
    if (!isFolderSyncSupported()) return;
    void (async () => {
      const handle = await restoreFolder();
      if (!handle) return;
      handleRef.current = handle;
      setFolderName(folderLabel(handle));
      const ok = await hasReadWritePermission(handle);
      setStatus(ok ? "connected" : "needs-permission");
      if (ok) await initialSync(handle);
    })();
  }, [initialSync]);

  useEffect(() => {
    if (status !== "connected" || !handleRef.current) return;
    const handle = handleRef.current;
    const id = window.setInterval(() => void poll(handle), POLL_MS);
    return () => window.clearInterval(id);
  }, [status, poll]);

  async function connect() {
    let handle: FolderHandle;
    try {
      handle = await pickFolder();
    } catch {
      return; // usuário cancelou o picker — nada a fazer
    }
    handleRef.current = handle;
    setFolderName(folderLabel(handle));
    setStatus("connected");
    await initialSync(handle);
  }

  async function reconnect() {
    if (!handleRef.current) return;
    const ok = await requestReadWritePermission(handleRef.current);
    if (ok) {
      setStatus("connected");
      await initialSync(handleRef.current);
    }
  }

  async function disconnect() {
    await forgetFolderHandle();
    handleRef.current = null;
    syncedAtRef.current.clear();
    trackedIdsRef.current.clear();
    setFolderName(null);
    setStatus(isFolderSyncSupported() ? "disconnected" : "unsupported");
  }

  return { status, folderName, connect, reconnect, disconnect, isDesktop: isTauri() };
}

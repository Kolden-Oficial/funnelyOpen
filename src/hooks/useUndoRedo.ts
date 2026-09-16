import { useStore } from "zustand";
import { useFunnelStore } from "../store/funnelStore";

/** Undo/redo do conteúdo dos boards (zundo) — ver funnelStore.ts pro escopo exato. */
export function useUndoRedo() {
  const pastStates = useStore(useFunnelStore.temporal, (s) => s.pastStates);
  const futureStates = useStore(useFunnelStore.temporal, (s) => s.futureStates);
  const { undo, redo } = useFunnelStore.temporal.getState();

  return {
    undo: () => undo(),
    redo: () => redo(),
    canUndo: pastStates.length > 0,
    canRedo: futureStates.length > 0,
  };
}

import { useEffect } from "react";
import { useFunnelStore } from "../store/funnelStore";
import { useUndoRedo } from "./useUndoRedo";

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

/** Delete/Backspace remove o nó ou a conexão selecionada, Cmd/Ctrl+D duplica nó, Cmd/Ctrl+Z desfaz/refaz. */
export function useKeyboardShortcuts() {
  const { undo, redo } = useUndoRedo();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      const typing = isTypingTarget(e.target);

      if (mod && !typing && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if (typing) return;

      const { selectedNodeId, selectedEdgeId, onNodesChange, onEdgesChange, duplicateNode } =
        useFunnelStore.getState();

      if (mod && e.key.toLowerCase() === "d" && selectedNodeId) {
        e.preventDefault();
        duplicateNode(selectedNodeId);
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedNodeId) {
          e.preventDefault();
          onNodesChange([{ type: "remove", id: selectedNodeId }]);
        } else if (selectedEdgeId) {
          e.preventDefault();
          onEdgesChange([{ type: "remove", id: selectedEdgeId }]);
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);
}

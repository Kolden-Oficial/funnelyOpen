import { useRef, useState } from "react";
import { Toolbar } from "./components/Toolbar";
import { Palette } from "./components/Palette";
import { Canvas } from "./components/Canvas";
import { NodeInspector } from "./components/NodeInspector";
import { HomeScreen } from "./components/HomeScreen";
import { useFunnelStore } from "./store/funnelStore";
import { useFolderSync } from "./hooks/useFolderSync";
import { useCloudSync } from "./hooks/useCloudSync";
import { useTheme } from "./hooks/useTheme";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useUndoRedo } from "./hooks/useUndoRedo";

export function App() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectBoard = useFunnelStore((s) => s.selectBoard);
  const nodeCount = useFunnelStore((s) => s.currentBoard().nodes.length);
  const folderSync = useFolderSync();
  const cloud = useCloudSync();
  const theme = useTheme();
  const undoRedo = useUndoRedo();
  const [view, setView] = useState<"home" | "canvas">("home");
  useKeyboardShortcuts();

  if (view === "home") {
    return (
      <HomeScreen
        folderSync={folderSync}
        cloud={cloud}
        theme={theme}
        onOpen={(boardId) => {
          selectBoard(boardId);
          setView("canvas");
        }}
      />
    );
  }

  return (
    <div className="app">
      <Toolbar
        wrapperRef={wrapperRef}
        theme={theme}
        undoRedo={undoRedo}
        cloud={cloud}
        onGoHome={() => setView("home")}
      />
      <Palette
        onAdd={(category, itemId) => {
          const offset = (nodeCount % 6) * 32;
          addNode(category, itemId, { x: 120 + offset, y: 120 + offset });
        }}
      />
      <Canvas wrapperRef={wrapperRef} />
      <NodeInspector />
    </div>
  );
}

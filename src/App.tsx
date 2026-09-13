import { useRef } from "react";
import { Toolbar } from "./components/Toolbar";
import { Palette } from "./components/Palette";
import { Canvas } from "./components/Canvas";
import { NodeInspector } from "./components/NodeInspector";
import { useFunnelStore } from "./store/funnelStore";
import { useFolderSync } from "./hooks/useFolderSync";
import { useTheme } from "./hooks/useTheme";

export function App() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const addNode = useFunnelStore((s) => s.addNode);
  const nodeCount = useFunnelStore((s) => s.currentBoard().nodes.length);
  const folderSync = useFolderSync();
  const theme = useTheme();

  return (
    <div className="app">
      <Toolbar wrapperRef={wrapperRef} folderSync={folderSync} theme={theme} />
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

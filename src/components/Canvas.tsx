import { useCallback, type DragEvent, type RefObject } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useFunnelStore } from "../store/funnelStore";
import { nodeTypes } from "./nodes/nodeTypes";
import { DRAG_MIME, type DragPayload } from "./Palette";

const defaultEdgeOptions = {
  type: "smoothstep" as const,
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--accent)" },
  style: { stroke: "var(--border-strong)", strokeWidth: 1.75 },
};

function CanvasInner({ wrapperRef }: { wrapperRef: RefObject<HTMLDivElement | null> }) {
  const board = useFunnelStore((s) => s.currentBoard());
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);
  const onConnect = useFunnelStore((s) => s.onConnect);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectNode = useFunnelStore((s) => s.selectNode);
  const setViewport = useFunnelStore((s) => s.setViewport);
  const { screenToFlowPosition } = useReactFlow();

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData(DRAG_MIME);
      if (!raw) return;
      let payload: DragPayload;
      try {
        payload = JSON.parse(raw) as DragPayload;
      } catch {
        return;
      }
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(payload.category, payload.itemId, position);
    },
    [addNode, screenToFlowPosition],
  );

  return (
    <div className="canvas" ref={wrapperRef} onDrop={onDrop} onDragOver={(e) => e.preventDefault()}>
      <ReactFlow
        key={board.id}
        nodes={board.nodes}
        edges={board.edges}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        {...(board.viewport ? { defaultViewport: board.viewport } : {})}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMoveEnd={(_, viewport) => setViewport(viewport)}
        onNodeClick={(_, node) => selectNode(node.id)}
        onPaneClick={() => selectNode(null)}
        fitView={!board.viewport}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} color="var(--border)" />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          maskColor="color-mix(in srgb, var(--bg) 75%, transparent)"
          style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}
        />
      </ReactFlow>
    </div>
  );
}

export function Canvas(props: { wrapperRef: RefObject<HTMLDivElement | null> }) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}

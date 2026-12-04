import { useCallback, useMemo, type DragEvent, type RefObject } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  MarkerType,
  SelectionMode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { LayoutGrid } from "lucide-react";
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
  const selectedEdgeId = useFunnelStore((s) => s.selectedEdgeId);
  const selectedNodeIds = useFunnelStore((s) => s.selectedNodeIds);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);
  const onConnect = useFunnelStore((s) => s.onConnect);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectEdge = useFunnelStore((s) => s.selectEdge);
  const organizeBoard = useFunnelStore((s) => s.organizeBoard);
  const setViewport = useFunnelStore((s) => s.setViewport);
  const { screenToFlowPosition, fitView } = useReactFlow();

  // A seleção vem da store; o React Flow só recebe o reflexo dela, assim
  // arrastar uma etapa selecionada leva todas as outras selecionadas junto.
  const nodes = useMemo(() => {
    const ids = new Set(selectedNodeIds);
    return board.nodes.map((n) =>
      ids.has(n.id) === Boolean(n.selected) ? n : { ...n, selected: ids.has(n.id) },
    );
  }, [board.nodes, selectedNodeIds]);

  const edges = useMemo(
    () =>
      board.edges.map((e) =>
        e.id === selectedEdgeId
          ? { ...e, style: { stroke: "var(--accent)", strokeWidth: 2.5 }, zIndex: 1 }
          : e,
      ),
    [board.edges, selectedEdgeId],
  );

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
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        {...(board.viewport ? { defaultViewport: board.viewport } : {})}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMoveEnd={(_, viewport) => setViewport(viewport)}
        onEdgeClick={(_, edge) => selectEdge(edge.id)}
        onPaneClick={() => selectEdge(null)}
        // Shift+clique soma/tira uma etapa da seleção; Shift+arrastar no fundo
        // desenha a caixa de seleção (basta encostar na etapa).
        multiSelectionKeyCode="Shift"
        selectionKeyCode="Shift"
        selectionMode={SelectionMode.Partial}
        // Delete/Backspace ficam com useKeyboardShortcuts, que já apaga a seleção toda.
        deleteKeyCode={null}
        fitView={!board.viewport}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} color="var(--border)" />
        <Controls showInteractive={false} />
        <Panel position="top-left">
          <button
            type="button"
            className="canvas__organize-btn"
            title="Reorganizar etapas automaticamente"
            onClick={() => {
              organizeBoard();
              window.requestAnimationFrame(() => fitView({ duration: 300 }));
            }}
          >
            <LayoutGrid size={14} />
            Organizar
          </button>
        </Panel>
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

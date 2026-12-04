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
import { childrenMap, hiddenCounts, hiddenNodeIds } from "../lib/collapse";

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
  // Ramos recolhidos: as etapas escondidas e as setas que chegam/saem delas
  // somem; cada etapa recebe (só aqui, não no board salvo) quantos filhos tem
  // e quantas etapas o seu ramo recolhido esconde, pro botão de +/−.
  const hidden = useMemo(() => hiddenNodeIds(board.nodes, board.edges), [board.nodes, board.edges]);
  const branchInfo = useMemo(() => {
    const children = childrenMap(board.nodes, board.edges);
    const counts = hiddenCounts(board.nodes, board.edges, hidden);
    return { children, counts };
  }, [board.nodes, board.edges, hidden]);

  const nodes = useMemo(() => {
    const ids = new Set(selectedNodeIds);
    return board.nodes.map((n) => {
      const branchCount = branchInfo.children.get(n.id)?.length ?? 0;
      const hiddenCount = branchInfo.counts.get(n.id) ?? 0;
      const isHidden = hidden.has(n.id);
      const selected = ids.has(n.id);
      if (
        !isHidden &&
        !n.hidden &&
        selected === Boolean(n.selected) &&
        branchCount === 0 &&
        hiddenCount === 0
      ) {
        return n;
      }
      return {
        ...n,
        hidden: isHidden,
        selected,
        data: {
          ...n.data,
          branchCount: branchCount || undefined,
          hiddenCount: hiddenCount || undefined,
        },
      };
    });
  }, [board.nodes, selectedNodeIds, hidden, branchInfo]);

  const edges = useMemo(
    () =>
      board.edges.map((e) => {
        if (hidden.has(e.source) || hidden.has(e.target)) return { ...e, hidden: true };
        return e.id === selectedEdgeId
          ? { ...e, style: { stroke: "var(--accent)", strokeWidth: 2.5 }, zIndex: 1 }
          : e;
      }),
    [board.edges, selectedEdgeId, hidden],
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

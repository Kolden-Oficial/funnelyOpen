import { useCallback, useEffect, useMemo, useRef, type DragEvent, type RefObject } from "react";
import {
  Background,
  BackgroundVariant,
  ControlButton,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useStore,
  MarkerType,
  SelectionMode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Frame, LayoutGrid, Maximize, StickyNote } from "lucide-react";
import type { Viewport } from "@xyflow/react";
import { useFunnelStore } from "../store/funnelStore";
import { nodeTypes } from "./nodes/nodeTypes";
import { DRAG_MIME, type DragPayload } from "./Palette";
import { childrenMap, hiddenCounts, hiddenNodeIds } from "../lib/collapse";
import { AREA_DEFAULT_SIZE } from "../lib/areas";
import { Legend } from "./Legend";
import { isArea, isStep } from "../types/funnel";

/**
 * Áreas ficam atrás de tudo, inclusive das setas. Mesmo selecionada (o React
 * Flow soma 1000 ao z-index) continua abaixo das etapas.
 */
const AREA_Z = -2000;

const defaultEdgeOptions = {
  type: "smoothstep" as const,
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--accent)" },
  style: { stroke: "var(--border-strong)", strokeWidth: 1.75 },
};

interface CanvasProps {
  wrapperRef: RefObject<HTMLDivElement | null>;
  /** Tela cheia: some tudo em volta e o funil fica centralizado. */
  presenting: boolean;
  onTogglePresentation: () => void;
}

function CanvasInner({ wrapperRef, presenting, onTogglePresentation }: CanvasProps) {
  const board = useFunnelStore((s) => s.currentBoard());
  const selectedEdgeId = useFunnelStore((s) => s.selectedEdgeId);
  const selectedNodeIds = useFunnelStore((s) => s.selectedNodeIds);
  const onNodesChange = useFunnelStore((s) => s.onNodesChange);
  const onEdgesChange = useFunnelStore((s) => s.onEdgesChange);
  const onConnect = useFunnelStore((s) => s.onConnect);
  const addNode = useFunnelStore((s) => s.addNode);
  const selectEdge = useFunnelStore((s) => s.selectEdge);
  const organizeBoard = useFunnelStore((s) => s.organizeBoard);
  const addArea = useFunnelStore((s) => s.addArea);
  const addNote = useFunnelStore((s) => s.addNote);
  const setViewport = useFunnelStore((s) => s.setViewport);
  const { screenToFlowPosition, fitView, getViewport, setViewport: moveViewport } = useReactFlow();

  // Entrando na tela cheia: guarda onde a pessoa estava. Saindo: volta pra lá.
  const viewportBeforeRef = useRef<Viewport | null>(null);
  useEffect(() => {
    if (presenting) {
      viewportBeforeRef.current = getViewport();
      return;
    }
    const before = viewportBeforeRef.current;
    if (!before) return;
    viewportBeforeRef.current = null;
    const timer = window.setTimeout(() => void moveViewport(before, { duration: 250 }), 50);
    return () => window.clearTimeout(timer);
  }, [presenting, getViewport, moveViewport]);

  // Na tela cheia, enquadra o funil no centro sempre que o tamanho do canvas
  // muda (o navegador entra na tela cheia em etapas). Lê o tamanho que o React
  // Flow já conhece: enquadrar antes disso deixava o funil fora do centro.
  const flowWidth = useStore((s) => s.width);
  const flowHeight = useStore((s) => s.height);
  useEffect(() => {
    if (!presenting) return;
    const frame = window.requestAnimationFrame(
      () => void fitView({ padding: 0.08, duration: 300 }),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [presenting, flowWidth, flowHeight, fitView]);

  // A seleção vem da store; o React Flow só recebe o reflexo dela, assim
  // arrastar uma etapa selecionada leva todas as outras selecionadas junto.
  // Ramos recolhidos: as etapas escondidas e as setas que chegam/saem delas
  // somem; cada etapa recebe (só aqui, não no board salvo) quantos filhos tem
  // e quantas etapas o seu ramo recolhido esconde, pro botão de +/−.
  // Recolher e contar filhos só olha as etapas (áreas e notas não têm seta).
  const steps = useMemo(() => board.nodes.filter(isStep), [board.nodes]);
  const hidden = useMemo(() => hiddenNodeIds(steps, board.edges), [steps, board.edges]);
  const branchInfo = useMemo(() => {
    const children = childrenMap(steps, board.edges);
    const counts = hiddenCounts(steps, board.edges, hidden);
    return { children, counts };
  }, [steps, board.edges, hidden]);

  const nodes = useMemo(() => {
    const ids = new Set(selectedNodeIds);
    return board.nodes.map((n) => {
      if (!isStep(n)) {
        const selected = ids.has(n.id);
        if (isArea(n)) return { ...n, selected, zIndex: AREA_Z };
        return selected === Boolean(n.selected) ? n : { ...n, selected };
      }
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

  /** Ponto do funil que está no meio da tela agora. */
  const viewCenter = useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  }, [screenToFlowPosition, wrapperRef]);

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
        {presenting ? (
          // Some sozinho depois de 2,5s (animação no CSS).
          <Panel position="top-center" className="canvas__fullscreen-hint">
            Tela cheia. Esc ou F para sair.
          </Panel>
        ) : (
          <>
            <Controls showInteractive={false}>
              <ControlButton title="Tela cheia: só o funil, centralizado (F)" onClick={onTogglePresentation}>
                <Maximize size={12} />
              </ControlButton>
            </Controls>
            <Panel position="top-left" className="canvas__tools">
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
              <button
                type="button"
                className="canvas__organize-btn"
                title="Área com título e cor pra agrupar etapas. Arrastar pelo título leva junto o que está dentro."
                onClick={() => {
                  const c = viewCenter();
                  addArea({
                    x: c.x - AREA_DEFAULT_SIZE.width / 2,
                    y: c.y - AREA_DEFAULT_SIZE.height / 2,
                  });
                }}
              >
                <Frame size={14} />
                Área
              </button>
              <button
                type="button"
                className="canvas__organize-btn"
                title="Texto solto pra explicar um trecho do fluxo"
                onClick={() => {
                  const c = viewCenter();
                  addNote({ x: c.x - 60, y: c.y - 16 });
                }}
              >
                <StickyNote size={14} />
                Nota
              </button>
            </Panel>
            <Legend />
            <MiniMap
              pannable
              zoomable
              maskColor="color-mix(in srgb, var(--bg) 75%, transparent)"
              style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)" }}
            />
          </>
        )}
      </ReactFlow>
    </div>
  );
}

export function Canvas(props: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}

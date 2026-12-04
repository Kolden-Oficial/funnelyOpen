import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
  type Viewport,
} from "@xyflow/react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { temporal } from "zundo";
import { makeId } from "../lib/id";
import { autoLayout } from "../lib/autoLayout";
import { arrangeNodes, type ArrangeKind } from "../lib/align";
import { hiddenNodeIds } from "../lib/collapse";
import { findCatalogItem, type NodeCategory } from "../components/nodes/catalog";
import type { FunnelBoard, FunnelFile, StepNode } from "../types/funnel";

function emptyBoard(name: string): FunnelBoard {
  const now = new Date().toISOString();
  return {
    id: makeId(),
    name,
    createdAt: now,
    updatedAt: now,
    nodes: [],
    edges: [],
    viewport: null,
  };
}

/** Estado de seleção a partir da lista de etapas selecionadas. */
function selection(ids: string[]) {
  return {
    selectedNodeIds: ids,
    selectedNodeId: ids.length === 1 ? ids[0]! : null,
  };
}

function makeNode(
  category: NodeCategory,
  itemId: string,
  position: { x: number; y: number },
): StepNode {
  const item = findCatalogItem(category, itemId);
  return {
    id: makeId(),
    type: "step",
    position,
    data: { category, itemId, label: item?.label ?? "Etapa", notes: "", url: "" },
  };
}

interface FunnelStore {
  boards: FunnelBoard[];
  currentBoardId: string;
  /** Etapa aberta no Inspector: só quando há exatamente uma selecionada. */
  selectedNodeId: string | null;
  /** Todas as etapas selecionadas (clique, Shift+clique ou Shift+arrastar). */
  selectedNodeIds: string[];
  selectedEdgeId: string | null;

  currentBoard: () => FunnelBoard;

  createBoard: (name: string) => void;
  renameBoard: (id: string, name: string) => void;
  deleteBoard: (id: string) => void;
  duplicateBoard: (id: string) => void;
  selectBoard: (id: string) => void;

  addNode: (
    category: NodeCategory,
    itemId: string,
    position: { x: number; y: number },
  ) => void;
  duplicateNode: (id: string) => void;
  updateNodeData: (id: string, patch: Partial<StepNode["data"]>) => void;
  selectNode: (id: string | null) => void;
  arrangeSelected: (kind: ArrangeKind) => void;
  toggleCollapse: (id: string) => void;
  selectEdge: (id: string | null) => void;
  organizeBoard: () => void;

  onNodesChange: (changes: NodeChange<StepNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  setViewport: (viewport: Viewport) => void;

  exportBoard: (id: string) => FunnelFile;
  importBoard: (file: FunnelFile) => void;
}

const INITIAL_BOARD = emptyBoard("Funil sem título");

export const useFunnelStore = create<FunnelStore>()(
  persist(
    temporal(
      (set, get) => ({
      boards: [INITIAL_BOARD],
      currentBoardId: INITIAL_BOARD.id,
      selectedNodeId: null,
      selectedNodeIds: [],
      selectedEdgeId: null,

      currentBoard: () => {
        const { boards, currentBoardId } = get();
        const board = boards.find((b) => b.id === currentBoardId);
        // Nunca deve faltar: se sumiu (board deletado), cai no primeiro disponível.
        return board ?? boards[0]!;
      },

      createBoard: (name) => {
        const board = emptyBoard(name || "Funil sem título");
        set((s) => ({ boards: [...s.boards, board], currentBoardId: board.id }));
      },

      renameBoard: (id, name) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === id
              ? { ...b, name, updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      deleteBoard: (id) => {
        set((s) => {
          const boards = s.boards.filter((b) => b.id !== id);
          const survivors = boards.length > 0 ? boards : [emptyBoard("Funil sem título")];
          const currentBoardId =
            s.currentBoardId === id ? survivors[0]!.id : s.currentBoardId;
          return { boards: survivors, currentBoardId };
        });
      },

      duplicateBoard: (id) => {
        set((s) => {
          const source = s.boards.find((b) => b.id === id);
          if (!source) return s;
          const now = new Date().toISOString();
          const idMap = new Map(source.nodes.map((n) => [n.id, makeId()]));
          const copy: FunnelBoard = {
            ...source,
            id: makeId(),
            name: `${source.name} (cópia)`,
            createdAt: now,
            updatedAt: now,
            nodes: source.nodes.map((n) => ({ ...n, id: idMap.get(n.id)! })),
            edges: source.edges.map((e) => ({
              ...e,
              id: makeId(),
              source: idMap.get(e.source) ?? e.source,
              target: idMap.get(e.target) ?? e.target,
            })),
          };
          return { boards: [...s.boards, copy], currentBoardId: copy.id };
        });
      },

      selectBoard: (id) => set({ currentBoardId: id, ...selection([]) }),

      addNode: (category, itemId, position) => {
        const node = makeNode(category, itemId, position);
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: [...b.nodes, node], updatedAt: new Date().toISOString() }
              : b,
          ),
          ...selection([node.id]),
        }));
      },

      duplicateNode: (id) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          const source = board?.nodes.find((n) => n.id === id);
          if (!board || !source) return s;
          const copy: StepNode = {
            ...source,
            id: makeId(),
            position: { x: source.position.x + 32, y: source.position.y + 32 },
            data: { ...source.data },
          };
          return {
            ...selection([copy.id]),
            boards: s.boards.map((b) =>
              b.id === board.id
                ? { ...b, nodes: [...b.nodes, copy], updatedAt: new Date().toISOString() }
                : b,
            ),
          };
        });
      },

      updateNodeData: (id, patch) => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? {
                  ...b,
                  updatedAt: new Date().toISOString(),
                  nodes: b.nodes.map((n) =>
                    n.id === id ? { ...n, data: { ...n.data, ...patch } } : n,
                  ),
                }
              : b,
          ),
        }));
      },

      selectNode: (id) => set(selection(id ? [id] : [])),
      selectEdge: (id) => set({ ...selection([]), selectedEdgeId: id }),

      toggleCollapse: (id) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          if (!board) return s;
          // Como no MindMeister, abrir/fechar um ramo já reorganiza o funil:
          // sem isso, recolher deixa um buraco e expandir encavala as etapas.
          // A ordem entre irmãos é mantida e Ctrl+Z desfaz.
          const nodes = autoLayout(
            board.nodes.map((n) =>
              n.id === id ? { ...n, data: { ...n.data, collapsed: !n.data.collapsed } } : n,
            ),
            board.edges,
          );
          // Etapa que sumiu não pode continuar selecionada.
          const hidden = hiddenNodeIds(nodes, board.edges);
          return {
            ...selection(s.selectedNodeIds.filter((sid) => !hidden.has(sid))),
            boards: s.boards.map((b) =>
              b.id === board.id ? { ...b, nodes, updatedAt: new Date().toISOString() } : b,
            ),
          };
        });
      },

      arrangeSelected: (kind) => {
        set((s) => {
          const board = s.boards.find((b) => b.id === s.currentBoardId);
          if (!board) return s;
          const moved = arrangeNodes(board.nodes, s.selectedNodeIds, kind);
          if (moved.size === 0) return s;
          return {
            boards: s.boards.map((b) =>
              b.id === board.id
                ? {
                    ...b,
                    updatedAt: new Date().toISOString(),
                    nodes: b.nodes.map((n) => {
                      const position = moved.get(n.id);
                      return position ? { ...n, position } : n;
                    }),
                  }
                : b,
            ),
          };
        });
      },

      organizeBoard: () => {
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, nodes: autoLayout(b.nodes, b.edges), updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      onNodesChange: (changes) => {
        set((s) => {
          const removedIds = new Set(
            changes.filter((c) => c.type === "remove").map((c) => c.id),
          );
          // "dimensions"/"select" são medição/seleção interna do React Flow,
          // não edição — só abrir um board não pode virar "atualizado agora".
          const isContentChange = changes.some(
            (c) => c.type !== "dimensions" && c.type !== "select",
          );
          // Seleção mora só na store (ver CLAUDE.md): as mudanças "select" do
          // React Flow (clique, Shift+clique, Shift+arrastar) viram a lista de
          // selecionadas e não são gravadas no nó.
          const selectChanges = changes.filter((c) => c.type === "select");
          const ids = new Set(s.selectedNodeIds);
          for (const c of selectChanges) {
            if (c.selected) ids.add(c.id);
            else ids.delete(c.id);
          }
          for (const id of removedIds) ids.delete(id);
          const nextIds = [...ids];
          const selectionChanged =
            nextIds.length !== s.selectedNodeIds.length ||
            nextIds.some((id, i) => id !== s.selectedNodeIds[i]);
          const otherChanges = changes.filter((c) => c.type !== "select");
          return {
            ...(selectionChanged
              ? {
                  ...selection(nextIds),
                  selectedEdgeId: nextIds.length > 0 ? null : s.selectedEdgeId,
                }
              : {}),
            boards: s.boards.map((b) =>
              b.id === s.currentBoardId
                ? {
                    ...b,
                    updatedAt: isContentChange ? new Date().toISOString() : b.updatedAt,
                    nodes:
                      otherChanges.length > 0
                        ? applyNodeChanges(otherChanges, b.nodes)
                        : b.nodes,
                    edges:
                      removedIds.size > 0
                        ? b.edges.filter(
                            (e) => !removedIds.has(e.source) && !removedIds.has(e.target),
                          )
                        : b.edges,
                  }
                : b,
            ),
          };
        });
      },

      onEdgesChange: (changes) => {
        set((s) => {
          const removedIds = new Set(
            changes.filter((c) => c.type === "remove").map((c) => c.id),
          );
          return {
            selectedEdgeId: removedIds.has(s.selectedEdgeId ?? "") ? null : s.selectedEdgeId,
            boards: s.boards.map((b) =>
              b.id === s.currentBoardId
                ? { ...b, edges: applyEdgeChanges(changes, b.edges) }
                : b,
            ),
          };
        });
      },

      onConnect: (connection) => {
        if (!connection.source || !connection.target) return;
        const edge: Edge = {
          id: makeId(),
          source: connection.source,
          target: connection.target,
          sourceHandle: connection.sourceHandle,
          targetHandle: connection.targetHandle,
        };
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId
              ? { ...b, edges: [...b.edges, edge], updatedAt: new Date().toISOString() }
              : b,
          ),
        }));
      },

      setViewport: (viewport) => {
        // Pan/zoom não é edição de conteúdo — não deve virar passo de undo.
        useFunnelStore.temporal.getState().pause();
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === s.currentBoardId ? { ...b, viewport } : b,
          ),
        }));
        useFunnelStore.temporal.getState().resume();
      },

      exportBoard: (id) => {
        const board = get().boards.find((b) => b.id === id) ?? get().currentBoard();
        return { format: "funnely-board", version: 1, board };
      },

      importBoard: (file) => {
        const now = new Date().toISOString();
        const board: FunnelBoard = {
          ...file.board,
          id: makeId(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ boards: [...s.boards, board], currentBoardId: board.id }));
      },
      }),
      {
        // Undo/redo só sobre o conteúdo dos boards — trocar de board ou
        // selecionar nó não deveria ser algo que Cmd+Z desfaz.
        partialize: (s) => ({ boards: s.boards }),
        limit: 50,
        // Junta chamadas próximas (digitação, arrastar nó) num passo de undo
        // só — sem isso, cada tecla ou frame de drag vira um passo separado.
        handleSet: (handleSet) => {
          let timer: ReturnType<typeof setTimeout> | undefined;
          return (...args: Parameters<typeof handleSet>) => {
            clearTimeout(timer);
            timer = setTimeout(() => handleSet(...args), 400);
          };
        },
      },
    ),
    {
      name: "funnely.boards.v1",
      partialize: (s) => ({ boards: s.boards, currentBoardId: s.currentBoardId }),
    },
  ),
);

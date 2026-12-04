import type { Edge, Node, Viewport } from "@xyflow/react";
import type { NodeCategory } from "../components/nodes/catalog";

export interface StepData extends Record<string, unknown> {
  category: NodeCategory;
  /** Chave do item no catálogo (catalog.ts) — junto com `category` resolve ícone/cor/etc. */
  itemId: string;
  label: string;
  notes: string;
  url: string;
  /** Ramo recolhido: as etapas que só se alcançam por aqui ficam escondidas. */
  collapsed?: boolean | undefined;
  /** Só na renderização (o Canvas injeta, nunca vai pro board salvo): quantos filhos diretos. */
  branchCount?: number | undefined;
  /** Só na renderização: quantas etapas este ramo recolhido esconde. */
  hiddenCount?: number | undefined;
}

export type StepNode = Node<StepData, "step">;

export interface FunnelBoard {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  nodes: StepNode[];
  edges: Edge[];
  viewport: Viewport | null;
}

export interface FunnelFile {
  format: "funnely-board";
  version: 1;
  board: FunnelBoard;
}

import type { Edge } from "@xyflow/react";
import { autoLayout } from "./autoLayout";
import { isArea, isStep, type AreaColor, type FunnelNode } from "../types/funnel";

export const AREA_COLORS: { id: AreaColor; label: string; hex: string }[] = [
  { id: "blue", label: "Azul", hex: "#3B82F6" },
  { id: "green", label: "Verde", hex: "#22C55E" },
  { id: "amber", label: "Âmbar", hex: "#F59E0B" },
  { id: "rose", label: "Rosa", hex: "#EC4899" },
  { id: "violet", label: "Violeta", hex: "#8B5CF6" },
  { id: "slate", label: "Cinza", hex: "#94A3B8" },
];

export function areaHex(color: AreaColor | undefined): string {
  return AREA_COLORS.find((c) => c.id === color)?.hex ?? AREA_COLORS[0]!.hex;
}

export const AREA_DEFAULT_SIZE = { width: 520, height: 340 };

// Mesmo tamanho padrão do autoLayout/align, pra nó que o React Flow ainda não mediu.
const DEFAULT_W = 220;
const DEFAULT_H = 100;

function size(n: FunnelNode) {
  return {
    w: n.measured?.width ?? n.width ?? DEFAULT_W,
    h: n.measured?.height ?? n.height ?? DEFAULT_H,
  };
}

/**
 * Etapas e notas que estão dentro da área (o centro delas cai no retângulo).
 * São as que andam junto quando a área é arrastada. Outras áreas não entram.
 */
export function nodesInsideArea(areaId: string, nodes: FunnelNode[]): string[] {
  const area = nodes.find((n) => n.id === areaId);
  if (!area || !isArea(area)) return [];
  const { w, h } = size(area);
  const { x, y } = area.position;
  return nodes
    .filter((n) => !isArea(n))
    .filter((n) => {
      const s = size(n);
      const cx = n.position.x + s.w / 2;
      const cy = n.position.y + s.h / 2;
      return cx >= x && cx <= x + w && cy >= y && cy <= y + h;
    })
    .map((n) => n.id);
}

/** Organizador em árvore só nas etapas; áreas e notas ficam onde estão. */
export function layoutSteps(nodes: FunnelNode[], edges: Edge[]): FunnelNode[] {
  const laid = new Map(autoLayout(nodes.filter(isStep), edges).map((n) => [n.id, n]));
  return nodes.map((n) => laid.get(n.id) ?? n);
}

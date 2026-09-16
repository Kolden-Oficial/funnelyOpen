import type { Edge } from "@xyflow/react";
import type { StepNode } from "../types/funnel";

const COL_GAP = 100;
const ROW_GAP = 40;
const DEFAULT_W = 220;
const DEFAULT_H = 100;

/**
 * Layout em camadas (Sugiyama simplificado): camada = maior caminho a partir
 * de uma raiz, ordem dentro da camada por baricentro dos pais — suficiente
 * pros grafos pequenos de um funil, sem precisar de dagre/elk.
 */
export function autoLayout(nodes: StepNode[], edges: Edge[]): StepNode[] {
  if (nodes.length === 0) return nodes;

  const parents = new Map<string, string[]>();
  const children = new Map<string, string[]>();
  for (const n of nodes) {
    parents.set(n.id, []);
    children.set(n.id, []);
  }
  for (const e of edges) {
    if (!parents.has(e.target) || !children.has(e.source)) continue;
    parents.get(e.target)!.push(e.source);
    children.get(e.source)!.push(e.target);
  }

  const layer = new Map<string, number>();
  const indegree = new Map(nodes.map((n) => [n.id, parents.get(n.id)!.length]));
  const queue = nodes.filter((n) => indegree.get(n.id) === 0).map((n) => n.id);
  for (const id of queue) layer.set(id, 0);
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const childId of children.get(id) ?? []) {
      layer.set(childId, Math.max(layer.get(childId) ?? 0, layer.get(id)! + 1));
      const remaining = (indegree.get(childId) ?? 0) - 1;
      indegree.set(childId, remaining);
      if (remaining === 0) queue.push(childId);
    }
  }
  // Ciclo ou nó isolado que nenhuma raiz alcançou — não deveria existir num
  // funil, mas cai na camada 0 em vez de travar o layout.
  for (const n of nodes) if (!layer.has(n.id)) layer.set(n.id, 0);

  const byLayer = new Map<number, StepNode[]>();
  for (const n of nodes) {
    const l = layer.get(n.id)!;
    if (!byLayer.has(l)) byLayer.set(l, []);
    byLayer.get(l)!.push(n);
  }

  const dims = (n: StepNode) => ({
    w: n.measured?.width ?? DEFAULT_W,
    h: n.measured?.height ?? DEFAULT_H,
  });

  const positioned = new Map<string, { x: number; y: number }>();
  let x = 0;
  for (const l of [...byLayer.keys()].sort((a, b) => a - b)) {
    const layerNodes = byLayer.get(l)!;
    if (l > 0) {
      // Baricentro: aproxima nós do centro vertical dos seus pais já
      // posicionados — reduz cruzamento de linha numa passada só.
      layerNodes.sort((a, b) => {
        const avgParentY = (id: string) => {
          const ys = (parents.get(id) ?? []).map((p) => positioned.get(p)?.y ?? 0);
          return ys.length ? ys.reduce((sum, y) => sum + y, 0) / ys.length : 0;
        };
        return avgParentY(a.id) - avgParentY(b.id);
      });
    }
    let y = 0;
    let colWidth = 0;
    for (const n of layerNodes) {
      const { w, h } = dims(n);
      positioned.set(n.id, { x, y });
      y += h + ROW_GAP;
      colWidth = Math.max(colWidth, w);
    }
    x += colWidth + COL_GAP;
  }

  return nodes.map((n) => ({ ...n, position: positioned.get(n.id) ?? n.position }));
}

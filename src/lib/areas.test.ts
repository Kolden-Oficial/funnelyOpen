import { describe, expect, it } from "vitest";
import { layoutSteps, nodesInsideArea } from "./areas";
import type { AreaNode, FunnelNode, NoteNode, StepNode } from "../types/funnel";

function step(id: string, x: number, y: number): StepNode {
  return {
    id,
    type: "step",
    position: { x, y },
    measured: { width: 100, height: 40 },
    data: { category: "source", itemId: "facebook-ad", label: id, notes: "", url: "" },
  };
}

const area: AreaNode = {
  id: "area",
  type: "area",
  position: { x: 0, y: 0 },
  width: 400,
  height: 300,
  data: { title: "Pesquisa", color: "blue" },
};

const note: NoteNode = { id: "note", type: "note", position: { x: 20, y: 20 }, data: { text: "oi" } };

describe("nodesInsideArea", () => {
  it("pega etapas e notas com o centro dentro da área", () => {
    const nodes: FunnelNode[] = [area, step("dentro", 50, 50), step("fora", 600, 50), note];
    expect(nodesInsideArea("area", nodes).sort()).toEqual(["dentro", "note"]);
  });

  it("etapa só com a beirada dentro fica de fora", () => {
    // centro em x = 380 + 50 = 430, além dos 400 da área
    expect(nodesInsideArea("area", [area, step("beirada", 380, 50)])).toEqual([]);
  });

  it("não carrega outras áreas", () => {
    const inner: AreaNode = { ...area, id: "inner", position: { x: 10, y: 10 }, width: 200, height: 120 };
    expect(nodesInsideArea("area", [area, inner])).toEqual([]);
  });
});

describe("layoutSteps", () => {
  it("organiza as etapas e deixa áreas e notas onde estavam", () => {
    const nodes: FunnelNode[] = [area, step("a", 900, 900), step("b", 900, 1200), note];
    const out = layoutSteps(nodes, [{ id: "e", source: "a", target: "b" }]);
    expect(out.find((n) => n.id === "area")).toBe(area);
    expect(out.find((n) => n.id === "note")).toBe(note);
    expect(out.find((n) => n.id === "a")!.position).not.toEqual({ x: 900, y: 900 });
    expect(out.map((n) => n.id)).toEqual(["area", "a", "b", "note"]);
  });
});

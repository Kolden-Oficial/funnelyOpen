import { describe, expect, it } from "vitest";
import type { Edge } from "@xyflow/react";
import { autoLayout } from "./autoLayout";
import type { StepNode } from "../types/funnel";

function node(id: string): StepNode {
  return {
    id,
    type: "step",
    position: { x: 0, y: 0 },
    data: { category: "action", itemId: "purchase", label: id, notes: "", url: "" },
  };
}

describe("autoLayout", () => {
  it("places a chain left to right, one column per layer", () => {
    const nodes = [node("a"), node("b"), node("c")];
    const edges: Edge[] = [
      { id: "e1", source: "a", target: "b" },
      { id: "e2", source: "b", target: "c" },
    ];

    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;

    expect(at("a").x).toBeLessThan(at("b").x);
    expect(at("b").x).toBeLessThan(at("c").x);
  });

  it("stacks fan-in nodes in the same column, downstream node in the next", () => {
    const nodes = [node("a"), node("b"), node("child")];
    const edges: Edge[] = [
      { id: "e1", source: "a", target: "child" },
      { id: "e2", source: "b", target: "child" },
    ];

    const result = autoLayout(nodes, edges);
    const at = (id: string) => result.find((n) => n.id === id)!.position;

    expect(at("a").x).toBe(at("b").x);
    expect(at("child").x).toBeGreaterThan(at("a").x);
    expect(at("a").y).not.toBe(at("b").y);
  });

  it("does not crash on a node with no connections", () => {
    const result = autoLayout([node("solo")], []);
    expect(result[0]!.position).toEqual({ x: 0, y: 0 });
  });
});

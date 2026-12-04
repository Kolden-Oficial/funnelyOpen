import { describe, expect, it } from "vitest";
import { AI_ITEMS, findCatalogItem, getCatalog, type NodeCategory } from "./catalog";

const CATEGORIES: NodeCategory[] = ["source", "page", "action", "ai"];

describe("catálogo", () => {
  it("não repete id dentro de uma categoria", () => {
    for (const category of CATEGORIES) {
      const ids = getCatalog(category).map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("aba IA tem LLMs, automação e bancos de dados", () => {
    const groups = new Set(AI_ITEMS.map((i) => i.group));
    expect(groups).toEqual(new Set(["LLMs", "Blocos de IA", "Automação", "Bancos de dados"]));
    expect(findCatalogItem("ai", "n8n")?.label).toBe("n8n");
    expect(findCatalogItem("ai", "supabase")?.category).toBe("ai");
  });
});

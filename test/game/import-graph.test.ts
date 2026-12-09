import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const GAME_DIR = "src/game";
const STATE_SPEC = "./state";

// Top-level `import ... from "..."` statements; `import type` is excluded so the
// graph only carries edges that survive at runtime.
const IMPORT_RE = /^import\s+([^;]*?)\s*from\s+"([^"]+)"/gm;

type RuntimeEdge = { from: string; to: string };

function moduleFiles(): string[] {
  return readdirSync(GAME_DIR)
    .filter((file) => file.endsWith(".ts"))
    .sort();
}

function resolveSpecifier(specifier: string): string | null {
  if (specifier.startsWith("./")) return `${specifier.slice(2)}.ts`;
  if (specifier.startsWith("@/game/")) return `${specifier.slice("@/game/".length)}.ts`;
  return null;
}

function runtimeEdges(files: readonly string[]): RuntimeEdge[] {
  const edges: RuntimeEdge[] = [];
  for (const from of files) {
    const source = readFileSync(join(GAME_DIR, from), "utf8");
    for (const match of source.matchAll(IMPORT_RE)) {
      const clause = match[1].trim();
      if (clause.startsWith("type ")) continue;
      const to = resolveSpecifier(match[2]);
      if (to !== null) edges.push({ from, to });
    }
  }
  return edges;
}

function findCycle(files: readonly string[], edges: readonly RuntimeEdge[]): string[] | null {
  const adjacency = new Map<string, string[]>();
  for (const file of files) adjacency.set(file, []);
  for (const edge of edges) adjacency.get(edge.from)?.push(edge.to);

  const mark = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  function visit(node: string): string[] | null {
    const seen = mark.get(node);
    if (seen === "done") return null;
    if (seen === "visiting") {
      const start = stack.indexOf(node);
      return [...stack.slice(start), node];
    }
    mark.set(node, "visiting");
    stack.push(node);
    for (const next of adjacency.get(node) ?? []) {
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    mark.set(node, "done");
    return null;
  }

  for (const file of files) {
    const cycle = visit(file);
    if (cycle) return cycle;
  }
  return null;
}

describe("src/game runtime import graph", () => {
  const files = moduleFiles();
  const edges = runtimeEdges(files);

  it("is acyclic", () => {
    const cycle = findCycle(files, edges);
    expect(cycle === null ? null : cycle.join(" -> ")).toBeNull();
  });

  it("keeps state -> tick one-way", () => {
    expect(edges).toContainEqual({ from: "state.ts", to: "tick.ts" });
    expect(edges.filter((edge) => edge.from === "tick.ts" && edge.to === "state.ts")).toEqual([]);

    const tickSource = readFileSync(join(GAME_DIR, "tick.ts"), "utf8");
    expect(tickSource).toMatch(/^import type .* from "\.\/state";/m);
  });

  it("points every resolved edge at a real file", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(edges.length).toBeGreaterThan(0);
    for (const edge of edges) {
      expect(existsSync(join(GAME_DIR, edge.to)), `${edge.from} -> ${edge.to}`).toBe(true);
    }
  });

  it("treats the known state importers as resolvable", () => {
    expect(resolveSpecifier(STATE_SPEC)).toBe("state.ts");
    expect(resolveSpecifier("@/game/state")).toBe("state.ts");
  });
});

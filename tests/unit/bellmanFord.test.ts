import { describe, expect, it } from "vitest";
import { GRAPH_A, GRAPH_B, GRAPH_C, GRAPH_D } from "@/data/graphs/referenceGraphs";
import { runBellmanFord } from "@/engine/bellman-ford/bellmanFord";
import { runDijkstra } from "@/engine/dijkstra/dijkstra";
import type { Graph } from "@/engine/types";

describe("Bellman-Ford Algorithm Engine", () => {
  it("computes exact optimal distances and paths on Graph B (negative weights)", () => {
    const result = runBellmanFord(GRAPH_B, "0", { targetId: "1" });

    expect(result.status).toBe("completed");
    expect(result.hasNegativeCycle).toBe(false);
    expect(result.distances).toEqual({
      "0": 0,
      "1": 4,
      "2": 7,
      "3": 5,
    });

    expect(result.paths["0"]).toEqual(["0"]);
    expect(result.paths["1"]).toEqual(["0", "2", "1"]);
    expect(result.paths["2"]).toEqual(["0", "2"]);
    expect(result.paths["3"]).toEqual(["0", "2", "3"]);
    expect(result.targetPath).toEqual(["0", "2", "1"]);
    expect(result.targetDistance).toBe(4);
    expect(result.metrics.theoreticalComplexity).toBe("O(V × E)");
  });

  it("matches Dijkstra exactly on Graph A and Graph D", () => {
    const bfA = runBellmanFord(GRAPH_A, "a", { targetId: "g" });
    const djA = runDijkstra(GRAPH_A, "a", { targetId: "g" });
    expect(bfA.distances).toEqual(djA.distances);
    expect(bfA.targetPath).toEqual(djA.targetPath);

    const bfD = runBellmanFord(GRAPH_D, "IND", { targetId: "ALM" });
    const djD = runDijkstra(GRAPH_D, "IND", { targetId: "ALM" });
    expect(bfD.distances).toEqual(djD.distances);
  });

  it("detects reachable negative-weight cycle on Graph C and marks affected nodes -Infinity", () => {
    const result = runBellmanFord(GRAPH_C, "S", { targetId: "D" });

    expect(result.status).toBe("negative_cycle");
    expect(result.hasNegativeCycle).toBe(true);
    expect(
      result.events.some((e) => e.type === "NEGATIVE_CYCLE_DETECTED")
    ).toBe(true);
    expect(result.negativeCycleNodes).toEqual(
      expect.arrayContaining(["A", "B", "C", "D"])
    );
    expect(result.distances["A"]).toBe(-Infinity);
    expect(result.distances["B"]).toBe(-Infinity);
    expect(result.distances["C"]).toBe(-Infinity);
    expect(result.distances["D"]).toBe(-Infinity);
    expect(result.targetPath).toBeNull();
  });

  it("does not report a false negative cycle when the cycle is unreachable from source", () => {
    const unreachableCycle: Graph = {
      id: "unreach-cycle",
      name: "Unreachable Negative Cycle",
      description: "Test",
      directed: true,
      defaultSource: "S",
      category: "custom",
      nodes: [
        { id: "S", label: "S", x: 0, y: 0 },
        { id: "T", label: "T", x: 100, y: 0 },
        { id: "X", label: "X", x: 200, y: 0 },
        { id: "Y", label: "Y", x: 300, y: 0 },
      ],
      edges: [
        { id: "e1", source: "S", target: "T", weight: 3, directed: true },
        { id: "e2", source: "X", target: "Y", weight: -2, directed: true },
        { id: "e3", source: "Y", target: "X", weight: -2, directed: true },
      ],
    };

    const res = runBellmanFord(unreachableCycle, "S", { targetId: "T" });
    expect(res.status).toBe("completed");
    expect(res.hasNegativeCycle).toBe(false);
    expect(res.distances["T"]).toBe(3);
    expect(res.distances["X"]).toBe(Infinity);
    expect(res.events.some((e) => e.type === "EARLY_STOP")).toBe(true);
  });
});

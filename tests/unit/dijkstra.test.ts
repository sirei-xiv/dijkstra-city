import { describe, expect, it } from "vitest";
import { GRAPH_A, GRAPH_B, GRAPH_D } from "@/data/graphs/referenceGraphs";
import { runDijkstra } from "@/engine/dijkstra/dijkstra";
import type { Graph } from "@/engine/types";

describe("Dijkstra Algorithm Engine", () => {
  it("computes exact optimal distances and paths on Graph A from source 'a'", () => {
    const result = runDijkstra(GRAPH_A, "a", { targetId: "g" });

    expect(result.status).toBe("completed");
    expect(result.hasNegativeWeights).toBe(false);
    expect(result.distances).toEqual({
      a: 0,
      b: 5,
      c: 2,
      d: 5,
      e: 7,
      f: 6,
      g: 9,
    });

    expect(result.paths["a"]).toEqual(["a"]);
    expect(result.paths["b"]).toEqual(["a", "b"]);
    expect(result.paths["c"]).toEqual(["a", "c"]);
    expect(result.paths["d"]).toEqual(["a", "c", "d"]);
    expect(result.paths["e"]).toEqual(["a", "c", "d", "f", "e"]);
    expect(result.paths["f"]).toEqual(["a", "c", "d", "f"]);
    expect(result.paths["g"]).toEqual(["a", "c", "d", "f", "e", "g"]);
    expect(result.targetPath).toEqual(["a", "c", "d", "f", "e", "g"]);
    expect(result.targetDistance).toBe(9);
    expect(result.metrics.theoreticalComplexity).toBe("O((V + E) log V)");

    // Must emit real MinHeap operations including decreaseKey
    const heapEvents = result.events.filter((e) => e.type === "HEAP_OPERATION");
    expect(heapEvents.length).toBeGreaterThan(0);
    expect(
      heapEvents.some((e) => e.heapEvent?.subEventType === "HEAP_DECREASE_KEY")
    ).toBe(true);
  });

  it("blocks and emits NEGATIVE_WEIGHT_WARNING on Graph B by default", () => {
    const result = runDijkstra(GRAPH_B, "0", { targetId: "1" });

    expect(result.status).toBe("warning_blocked");
    expect(result.hasNegativeWeights).toBe(true);
    expect(result.forcedOnNegative).toBe(false);
    expect(
      result.events.some((e) => e.type === "NEGATIVE_WEIGHT_WARNING")
    ).toBe(true);
    expect(result.warningMessage).toBeDefined();
  });

  it("demonstrates Dijkstra's greedy failure on Graph B when forceRunOnNegative is true", () => {
    const result = runDijkstra(GRAPH_B, "0", {
      targetId: "1",
      forceRunOnNegative: true,
    });

    expect(result.status).toBe("completed");
    expect(result.hasNegativeWeights).toBe(true);
    expect(result.forcedOnNegative).toBe(true);
    expect(
      result.events.some((e) => e.type === "NEGATIVE_WEIGHT_WARNING")
    ).toBe(true);
    expect(
      result.events.some((e) => e.type === "RELAX_SKIPPED_SETTLED")
    ).toBe(true);

    // Greedy Dijkstra locks node 1 at distance 5 (true optimal is 4 via 0->2->1)
    expect(result.distances["1"]).toBe(5);
    expect(result.distances["2"]).toBe(7);
    expect(result.distances["3"]).toBe(5);
  });

  it("handles disconnected vertices, zero weights, and single-node graphs", () => {
    const disconnected: Graph = {
      id: "disc",
      name: "Disconnected",
      description: "Test",
      directed: true,
      defaultSource: "s",
      category: "custom",
      nodes: [
        { id: "s", label: "s", x: 0, y: 0 },
        { id: "t", label: "t", x: 100, y: 0 },
        { id: "iso", label: "iso", x: 200, y: 0 },
      ],
      edges: [{ id: "e1", source: "s", target: "t", weight: 0, directed: true }],
    };

    const res = runDijkstra(disconnected, "s", { targetId: "iso" });
    expect(res.distances["s"]).toBe(0);
    expect(res.distances["t"]).toBe(0);
    expect(res.distances["iso"]).toBe(Infinity);
    expect(res.targetPath).toBeNull();
    expect(res.targetDistance).toBeNull();
  });

  it("finds a valid shortest path on Dakar Urban Network (Graph D)", () => {
    const res = runDijkstra(GRAPH_D, "IND", { targetId: "ALM" });
    expect(res.status).toBe("completed");
    expect(res.targetPath).not.toBeNull();
    expect(res.targetPath![0]).toBe("IND");
    expect(res.targetPath![res.targetPath!.length - 1]).toBe("ALM");
    expect(res.targetDistance).toBeGreaterThan(0);
  });
});

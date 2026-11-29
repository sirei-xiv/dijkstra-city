export * from "./types";
export * from "./validation";
export { MinHeap } from "./heap/MinHeap";
export {
  reconstructPath,
  reconstructAllPaths,
  getPathEdgeIds,
} from "./path-reconstruction/reconstructPath";
export { runDijkstra } from "./dijkstra/dijkstra";
export { runBellmanFord } from "./bellman-ford/bellmanFord";

import { runBellmanFord } from "./bellman-ford/bellmanFord";
import { runDijkstra } from "./dijkstra/dijkstra";
import type { AlgorithmResult, AlgorithmType, Graph } from "./types";

export function runAlgorithm(
  graph: Graph,
  algorithm: AlgorithmType,
  sourceId: string,
  options: { targetId?: string; forceRunOnNegative?: boolean } = {}
): AlgorithmResult {
  if (algorithm === "dijkstra") {
    return runDijkstra(graph, sourceId, options);
  }
  return runBellmanFord(graph, sourceId, { targetId: options.targetId });
}

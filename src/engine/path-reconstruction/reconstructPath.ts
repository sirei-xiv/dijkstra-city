import type { GraphEdge } from "../types";

export function reconstructPath(
  sourceId: string,
  targetId: string,
  predecessors: Record<string, string | null>,
  distances: Record<string, number>
): string[] | null {
  const dist = distances[targetId];
  if (dist === undefined || !Number.isFinite(dist)) {
    return null;
  }

  const path: string[] = [];
  const visited = new Set<string>();
  let current: string | null = targetId;

  while (current !== null) {
    if (visited.has(current)) {
      return null; // Cycle safety guard
    }
    visited.add(current);
    path.push(current);
    if (current === sourceId) {
      return path.reverse();
    }
    current = predecessors[current] ?? null;
  }

  return null;
}

export function reconstructAllPaths(
  sourceId: string,
  nodeIds: string[],
  predecessors: Record<string, string | null>,
  distances: Record<string, number>
): Record<string, string[]> {
  const paths: Record<string, string[]> = {};
  for (const nodeId of nodeIds) {
    const p = reconstructPath(sourceId, nodeId, predecessors, distances);
    if (p) {
      paths[nodeId] = p;
    }
  }
  return paths;
}

export function getPathEdgeIds(
  path: string[] | null,
  edges: GraphEdge[],
  graphDirected: boolean
): string[] {
  if (!path || path.length < 2) return [];
  const ids: string[] = [];

  for (let i = 0; i < path.length - 1; i++) {
    const u = path[i];
    const v = path[i + 1];
    // Find best matching edge between u and v
    const matching = edges
      .filter((e) => {
        const isDir = e.directed ?? graphDirected;
        if (e.source === u && e.target === v) return true;
        if (!isDir && e.source === v && e.target === u) return true;
        return false;
      })
      .sort((a, b) => a.weight - b.weight);

    if (matching.length > 0) {
      ids.push(matching[0].id);
    }
  }

  return ids;
}

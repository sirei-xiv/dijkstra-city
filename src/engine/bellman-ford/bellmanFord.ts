import {
  getPathEdgeIds,
  reconstructAllPaths,
  reconstructPath,
} from "../path-reconstruction/reconstructPath";
import type {
  AlgorithmEvent,
  AlgorithmResult,
  BellmanFordOptions,
  Graph,
  GraphEdge,
  NodeStatus,
} from "../types";
import { hasNegativeWeights, validateGraph } from "../validation";

interface DirectedRelaxEdge {
  edge: GraphEdge;
  u: string;
  v: string;
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function cloneRecord<T>(rec: Record<string, T>): Record<string, T> {
  return { ...rec };
}

export function runBellmanFord(
  graph: Graph,
  sourceId: string,
  options: BellmanFordOptions = {}
): AlgorithmResult {
  const startTime = nowMs();
  const targetId = options.targetId;

  const validation = validateGraph(graph, "bellman-ford", sourceId, targetId);
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(" "));
  }

  const nodeIds = graph.nodes.map((n) => n.id);
  const V = nodeIds.length;
  const distances: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  const nodeStatuses: Record<string, NodeStatus> = {};

  for (const id of nodeIds) {
    distances[id] = id === sourceId ? 0 : Infinity;
    predecessors[id] = null;
    nodeStatuses[id] = id === sourceId ? "source" : "unvisited";
  }

  const directedEdges: DirectedRelaxEdge[] = [];
  const adjacency: Record<string, string[]> = {};
  for (const id of nodeIds) {
    adjacency[id] = [];
  }
  for (const edge of graph.edges) {
    const isDir = edge.directed ?? graph.directed;
    directedEdges.push({ edge, u: edge.source, v: edge.target });
    adjacency[edge.source].push(edge.target);
    if (!isDir) {
      directedEdges.push({ edge, u: edge.target, v: edge.source });
      adjacency[edge.target].push(edge.source);
    }
  }

  const events: AlgorithmEvent[] = [];
  let stepCounter = 0;
  let edgesExamined = 0;
  let relaxationsSucceeded = 0;
  let passesCompleted = 0;
  const relaxedEdgeSet = new Set<string>();

  const countReachable = () =>
    nodeIds.filter((id) => Number.isFinite(distances[id])).length;

  const pushEvent = (
    partial: Omit<
      AlgorithmEvent,
      | "id"
      | "step"
      | "algorithm"
      | "distances"
      | "predecessors"
      | "nodeStatuses"
      | "heapSnapshot"
      | "metricsSnapshot"
      | "activeEdgeIds"
      | "relaxedEdgeIds"
      | "pathEdgeIds"
      | "pathNodeIds"
    > & {
      activeEdgeIds?: string[];
      pathEdgeIds?: string[];
      pathNodeIds?: string[];
    }
  ) => {
    stepCounter++;
    events.push({
      id: `bf-evt-${stepCounter}`,
      step: stepCounter,
      algorithm: "bellman-ford",
      nodeId: partial.nodeId,
      targetNodeId: partial.targetNodeId,
      edgeId: partial.edgeId,
      edgeWeight: partial.edgeWeight,
      oldDistance: partial.oldDistance,
      newDistance: partial.newDistance,
      candidateDistance: partial.candidateDistance,
      passNumber: partial.passNumber,
      type: partial.type,
      message: partial.message,
      distances: cloneRecord(distances),
      predecessors: cloneRecord(predecessors),
      nodeStatuses: cloneRecord(nodeStatuses),
      activeEdgeIds: partial.activeEdgeIds ?? [],
      relaxedEdgeIds: Array.from(relaxedEdgeSet),
      pathEdgeIds: partial.pathEdgeIds ?? [],
      pathNodeIds: partial.pathNodeIds ?? [],
      heapSnapshot: [],
      metricsSnapshot: {
        nodesProcessed: countReachable(),
        edgesExamined,
        relaxationsSucceeded,
        heapSize: 0,
        heapSwaps: 0,
        passNumber: passesCompleted,
      },
    });
  };

  pushEvent({
    type: "INIT",
    nodeId: sourceId,
    message: `Initialisation de Bellman-Ford depuis "${sourceId}" : d(${sourceId}) = 0, autres sommets = ∞. Jusqu'à |V| - 1 = ${Math.max(0, V - 1)} passe(s) de relâchement.`,
  });

  let stoppedEarly = false;

  for (let pass = 1; pass <= Math.max(0, V - 1); pass++) {
    passesCompleted = pass;
    let passChanges = 0;

    pushEvent({
      type: "PASS_START",
      passNumber: pass,
      message: `Début de la passe ${pass} sur ${V - 1} : parcours de toutes les arêtes (${directedEdges.length}).`,
    });

    for (const { edge, u, v } of directedEdges) {
      edgesExamined++;
      const w = edge.weight;
      const du = distances[u];
      const dv = distances[v];
      const candidate = du === Infinity ? Infinity : du + w;

      pushEvent({
        type: "EDGE_EXAMINE",
        nodeId: u,
        targetNodeId: v,
        edgeId: edge.id,
        edgeWeight: w,
        oldDistance: dv,
        candidateDistance: candidate,
        passNumber: pass,
        activeEdgeIds: [edge.id],
        message: `Passe ${pass} — Examen de ${u} → ${v} (poids ${w}) : d(${u}) = ${du === Infinity ? "∞" : du}, candidate = ${candidate === Infinity ? "∞" : candidate}, actuelle d(${v}) = ${dv === Infinity ? "∞" : dv}.`,
      });

      if (du !== Infinity && candidate < dv) {
        distances[v] = candidate;
        predecessors[v] = u;
        if (v !== sourceId) {
          nodeStatuses[v] = "discovered";
        }
        relaxationsSucceeded++;
        passChanges++;
        relaxedEdgeSet.add(edge.id);

        pushEvent({
          type: "RELAX_SUCCESS",
          nodeId: u,
          targetNodeId: v,
          edgeId: edge.id,
          edgeWeight: w,
          oldDistance: dv,
          newDistance: candidate,
          candidateDistance: candidate,
          passNumber: pass,
          activeEdgeIds: [edge.id],
          message: `Relâchement réussi sur ${u} → ${v} : d(${v}) passe de ${dv === Infinity ? "∞" : dv} à ${candidate}, prédécesseur(${v}) = "${u}".`,
        });
      } else {
        pushEvent({
          type: "RELAX_FAIL",
          nodeId: u,
          targetNodeId: v,
          edgeId: edge.id,
          edgeWeight: w,
          oldDistance: dv,
          candidateDistance: candidate,
          passNumber: pass,
          activeEdgeIds: [edge.id],
          message:
            du === Infinity
              ? `Sommet "${u}" encore inaccessible (∞) : arête ${u} → ${v} ignorée.`
              : `Aucune amélioration sur ${u} → ${v} (${candidate} ≥ ${dv === Infinity ? "∞" : dv}).`,
        });
      }
    }

    pushEvent({
      type: "PASS_END",
      passNumber: pass,
      message: `Fin de la passe ${pass} : ${passChanges} relaxation(s) effectuée(s).`,
    });

    if (passChanges === 0) {
      stoppedEarly = true;
      pushEvent({
        type: "EARLY_STOP",
        passNumber: pass,
        message: `Arrêt anticipé après la passe ${pass} : aucune distance n'a été modifiée, les distances sont convergées.`,
      });
      break;
    }
  }

  // V-th pass: check for negative-weight cycle reachable from source
  const negativeSeedNodes = new Set<string>();
  const negativeCycleEdgeIds = new Set<string>();

  if (!stoppedEarly && V > 0) {
    pushEvent({
      type: "NEGATIVE_CYCLE_CHECK",
      passNumber: V,
      message: `Exécution de la ${V}e passe (vérification d'absence de cycle de poids négatif accessible depuis "${sourceId}").`,
    });

    for (const { edge, u, v } of directedEdges) {
      edgesExamined++;
      const du = distances[u];
      const dv = distances[v];
      if (du !== Infinity && du + edge.weight < dv) {
        negativeSeedNodes.add(u);
        negativeSeedNodes.add(v);
        negativeCycleEdgeIds.add(edge.id);
      }
    }
  }

  const hasNegCycle = negativeSeedNodes.size > 0;
  const affectedNodes = new Set<string>();

  if (hasNegCycle) {
    // Propagate -Infinity to every vertex reachable from any negative cycle
    const queue = Array.from(negativeSeedNodes);
    for (const seed of queue) {
      affectedNodes.add(seed);
    }
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const next of adjacency[curr] ?? []) {
        if (!affectedNodes.has(next)) {
          affectedNodes.add(next);
          queue.push(next);
        }
      }
    }

    // Collect edges lying between affected nodes
    for (const edge of graph.edges) {
      if (affectedNodes.has(edge.source) && affectedNodes.has(edge.target)) {
        negativeCycleEdgeIds.add(edge.id);
      }
    }

    for (const nodeId of affectedNodes) {
      distances[nodeId] = -Infinity;
      nodeStatuses[nodeId] = "negative-cycle";
    }

    const affectedList = Array.from(affectedNodes);
    pushEvent({
      type: "NEGATIVE_CYCLE_DETECTED",
      passNumber: V,
      activeEdgeIds: Array.from(negativeCycleEdgeIds),
      message: `Cycle de poids négatif accessible détecté lors de la ${V}e passe ! Les sommets affectés (${affectedList.join(", ")}) ont une distance de -∞ : aucun plus court chemin fini n'existe.`,
    });

    const elapsed = Number((nowMs() - startTime).toFixed(3));

    return {
      algorithm: "bellman-ford",
      graphId: graph.id,
      sourceId,
      targetId: targetId ?? graph.defaultTarget,
      status: "negative_cycle",
      hasNegativeWeights: hasNegativeWeights(graph),
      forcedOnNegative: false,
      hasNegativeCycle: true,
      negativeCycleNodes: affectedList,
      negativeCycleEdges: Array.from(negativeCycleEdgeIds),
      distances,
      predecessors,
      paths: {},
      targetPath: null,
      targetDistance: null,
      events,
      warningMessage: `Cycle de poids négatif détecté affectant les sommets : ${affectedList.join(", ")}.`,
      metrics: {
        nodeCount: V,
        edgeCount: graph.edges.length,
        nodesProcessed: countReachable(),
        edgesExamined,
        relaxationsSucceeded,
        heapOperations: 0,
        heapSwaps: 0,
        passesCompleted,
        executionTimeMs: elapsed,
        theoreticalComplexity: "O(V × E)",
      },
    };
  }

  // Mark finite reachable nodes as settled
  for (const id of nodeIds) {
    if (id === sourceId) {
      nodeStatuses[id] = "source";
    } else if (Number.isFinite(distances[id])) {
      nodeStatuses[id] = "settled";
    } else {
      nodeStatuses[id] = "unvisited";
    }
  }

  const paths = reconstructAllPaths(sourceId, nodeIds, predecessors, distances);
  const resolvedTarget = targetId ?? graph.defaultTarget;
  const targetPath = resolvedTarget
    ? reconstructPath(sourceId, resolvedTarget, predecessors, distances)
    : null;
  const targetDistance =
    resolvedTarget && Number.isFinite(distances[resolvedTarget])
      ? distances[resolvedTarget]
      : null;
  const pathEdgeIds = getPathEdgeIds(targetPath, graph.edges, graph.directed);

  if (targetPath && resolvedTarget) {
    for (const pid of targetPath) {
      nodeStatuses[pid] = pid === sourceId ? "source" : "path";
    }
    pushEvent({
      type: "PATH_RECONSTRUCTED",
      nodeId: resolvedTarget,
      newDistance: targetDistance ?? undefined,
      pathEdgeIds,
      pathNodeIds: targetPath,
      message: `Chemin optimal reconstitué vers "${resolvedTarget}" : ${targetPath.join(" → ")} (distance totale = ${targetDistance}).`,
    });
  }

  pushEvent({
    type: "COMPLETE",
    pathEdgeIds,
    pathNodeIds: targetPath ?? [],
    message: `Bellman-Ford terminé sans cycle négatif en ${passesCompleted} passe(s) (${relaxationsSucceeded} relaxation(s) réussie(s)).`,
  });

  const elapsed = Number((nowMs() - startTime).toFixed(3));

  return {
    algorithm: "bellman-ford",
    graphId: graph.id,
    sourceId,
    targetId: resolvedTarget,
    status: "completed",
    hasNegativeWeights: hasNegativeWeights(graph),
    forcedOnNegative: false,
    hasNegativeCycle: false,
    negativeCycleNodes: [],
    negativeCycleEdges: [],
    distances,
    predecessors,
    paths,
    targetPath,
    targetDistance,
    events,
    metrics: {
      nodeCount: V,
      edgeCount: graph.edges.length,
      nodesProcessed: countReachable(),
      edgesExamined,
      relaxationsSucceeded,
      heapOperations: 0,
      heapSwaps: 0,
      passesCompleted,
      executionTimeMs: elapsed,
      theoreticalComplexity: "O(V × E)",
    },
  };
}

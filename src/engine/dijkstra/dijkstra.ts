import { MinHeap } from "../heap/MinHeap";
import {
  getPathEdgeIds,
  reconstructAllPaths,
  reconstructPath,
} from "../path-reconstruction/reconstructPath";
import type {
  AlgorithmEvent,
  AlgorithmResult,
  DijkstraOptions,
  Graph,
  GraphEdge,
  HeapSubEvent,
  NodeStatus,
} from "../types";
import { getNegativeEdges, validateGraph } from "../validation";

interface AdjacencyItem {
  edge: GraphEdge;
  to: string;
}

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function cloneRecord<T>(rec: Record<string, T>): Record<string, T> {
  return { ...rec };
}

export function runDijkstra(
  graph: Graph,
  sourceId: string,
  options: DijkstraOptions = {}
): AlgorithmResult {
  const startTime = nowMs();
  const targetId = options.targetId;
  const forceRunOnNegative = Boolean(options.forceRunOnNegative);

  const validation = validateGraph(graph, "dijkstra", sourceId, targetId);
  if (!validation.valid) {
    throw new Error(validation.errors.map((e) => e.message).join(" "));
  }

  const negativeEdges = getNegativeEdges(graph);
  const hasNeg = negativeEdges.length > 0;

  const nodeIds = graph.nodes.map((n) => n.id);
  const distances: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  const nodeStatuses: Record<string, NodeStatus> = {};

  for (const id of nodeIds) {
    distances[id] = id === sourceId ? 0 : Infinity;
    predecessors[id] = null;
    nodeStatuses[id] = id === sourceId ? "source" : "unvisited";
  }

  const events: AlgorithmEvent[] = [];
  let stepCounter = 0;
  let nodesProcessed = 0;
  let edgesExamined = 0;
  let relaxationsSucceeded = 0;
  const relaxedEdgeSet = new Set<string>();

  const heap = new MinHeap();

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
      heapSnapshotOverride?: AlgorithmEvent["heapSnapshot"];
    }
  ) => {
    stepCounter++;
    const heapSnap = partial.heapSnapshotOverride ?? heap.toArray();
    events.push({
      id: `dijkstra-evt-${stepCounter}`,
      step: stepCounter,
      algorithm: "dijkstra",
      nodeId: partial.nodeId,
      targetNodeId: partial.targetNodeId,
      edgeId: partial.edgeId,
      edgeWeight: partial.edgeWeight,
      oldDistance: partial.oldDistance,
      newDistance: partial.newDistance,
      candidateDistance: partial.candidateDistance,
      passNumber: partial.passNumber,
      type: partial.type,
      heapEvent: partial.heapEvent,
      message: partial.message,
      distances: cloneRecord(distances),
      predecessors: cloneRecord(predecessors),
      nodeStatuses: cloneRecord(nodeStatuses),
      activeEdgeIds: partial.activeEdgeIds ?? [],
      relaxedEdgeIds: Array.from(relaxedEdgeSet),
      pathEdgeIds: partial.pathEdgeIds ?? [],
      pathNodeIds: partial.pathNodeIds ?? [],
      heapSnapshot: heapSnap,
      metricsSnapshot: {
        nodesProcessed,
        edgesExamined,
        relaxationsSucceeded,
        heapSize: heapSnap.length,
        heapSwaps: heap.getSwapCount(),
        passNumber: 0,
      },
    });
  };

  pushEvent({
    type: "INIT",
    nodeId: sourceId,
    message: `Initialisation de Dijkstra depuis la source "${sourceId}" : d(${sourceId}) = 0, tous les autres sommets à ∞.`,
  });

  let warningMessage: string | undefined;
  if (hasNeg) {
    const negDesc = negativeEdges
      .map((e) => `${e.source} → ${e.target} (${e.weight})`)
      .join(", ");
    warningMessage = `Poids négatif détecté sur ${negDesc}. L'algorithme de Dijkstra repose sur l'hypothèse gloutonne de poids positifs ou nuls et ne garantit pas l'optimalité ici.`;

    pushEvent({
      type: "NEGATIVE_WEIGHT_WARNING",
      activeEdgeIds: negativeEdges.map((e) => e.id),
      message: forceRunOnNegative
        ? `Alerte poids négatif (${negDesc}) : exécution pédagogique forcée activée pour démontrer l'erreur gloutonne de Dijkstra.`
        : `${warningMessage} Basculez vers Bellman-Ford ou activez l'exécution pédagogique forcée.`,
    });

    if (!forceRunOnNegative) {
      const elapsed = Number((nowMs() - startTime).toFixed(3));
      return {
        algorithm: "dijkstra",
        graphId: graph.id,
        sourceId,
        targetId,
        status: "warning_blocked",
        hasNegativeWeights: true,
        forcedOnNegative: false,
        hasNegativeCycle: false,
        negativeCycleNodes: [],
        negativeCycleEdges: [],
        distances,
        predecessors,
        paths: { [sourceId]: [sourceId] },
        targetPath: targetId === sourceId ? [sourceId] : null,
        targetDistance: targetId === sourceId ? 0 : null,
        events,
        warningMessage,
        metrics: {
          nodeCount: graph.nodes.length,
          edgeCount: graph.edges.length,
          nodesProcessed: 0,
          edgesExamined: 0,
          relaxationsSucceeded: 0,
          heapOperations: 0,
          heapSwaps: 0,
          passesCompleted: 0,
          executionTimeMs: elapsed,
          theoreticalComplexity: "O((V + E) log V)",
        },
      };
    }
  }

  // Build deterministic adjacency list
  const adjacency: Record<string, AdjacencyItem[]> = {};
  for (const id of nodeIds) {
    adjacency[id] = [];
  }
  for (const edge of graph.edges) {
    const isDir = edge.directed ?? graph.directed;
    adjacency[edge.source].push({ edge, to: edge.target });
    if (!isDir) {
      adjacency[edge.target].push({ edge, to: edge.source });
    }
  }

  // Subscribe to real MinHeap operations
  heap.setListener((heapEvent: HeapSubEvent) => {
    pushEvent({
      type: "HEAP_OPERATION",
      nodeId: heapEvent.nodeId,
      newDistance: heapEvent.priority,
      oldDistance: heapEvent.previousPriority,
      heapEvent,
      heapSnapshotOverride: heapEvent.heapAfter,
      message: heapEvent.message,
    });
  });

  // Insert source into MinHeap
  heap.insert(sourceId, 0);

  const settled = new Set<string>();

  while (!heap.isEmpty()) {
    const extracted = heap.extractMin();
    if (!extracted) break;

    const u = extracted.nodeId;
    if (settled.has(u)) continue;

    nodeStatuses[u] = "current";
    pushEvent({
      type: "NODE_EXTRACT",
      nodeId: u,
      newDistance: distances[u],
      message: `Le sommet "${u}" (distance ${distances[u]}) est extrait du tas minimum et devient le sommet courant.`,
    });

    const neighbors = adjacency[u] ?? [];
    for (const { edge, to: v } of neighbors) {
      edgesExamined++;
      const w = edge.weight;
      const oldDist = distances[v];
      const candidate = distances[u] + w;

      pushEvent({
        type: "EDGE_EXAMINE",
        nodeId: u,
        targetNodeId: v,
        edgeId: edge.id,
        edgeWeight: w,
        oldDistance: oldDist,
        candidateDistance: candidate,
        activeEdgeIds: [edge.id],
        message: `Examen de l'arête ${u} → ${v} (poids ${w}) : distance candidate = ${distances[u]} + (${w}) = ${candidate} face à d(${v}) = ${oldDist === Infinity ? "∞" : oldDist}.`,
      });

      if (settled.has(v)) {
        const wouldImprove = candidate < oldDist;
        pushEvent({
          type: wouldImprove ? "RELAX_SKIPPED_SETTLED" : "RELAX_FAIL",
          nodeId: u,
          targetNodeId: v,
          edgeId: edge.id,
          edgeWeight: w,
          oldDistance: oldDist,
          candidateDistance: candidate,
          activeEdgeIds: [edge.id],
          message: wouldImprove
            ? `Erreur gloutonne mise en évidence ! ${u} → ${v} offrirait ${candidate} < ${oldDist}, mais "${v}" a déjà été figé comme traité par Dijkstra et n'est pas réouvert.`
            : `Le sommet "${v}" est déjà traité définitivement (d(${v}) = ${oldDist}). Relaxation ignorée.`,
        });
        continue;
      }

      if (candidate < oldDist) {
        distances[v] = candidate;
        predecessors[v] = u;
        if (v !== sourceId) {
          nodeStatuses[v] = "discovered";
        }
        relaxationsSucceeded++;
        relaxedEdgeSet.add(edge.id);

        pushEvent({
          type: "RELAX_SUCCESS",
          nodeId: u,
          targetNodeId: v,
          edgeId: edge.id,
          edgeWeight: w,
          oldDistance: oldDist,
          newDistance: candidate,
          candidateDistance: candidate,
          activeEdgeIds: [edge.id],
          message: `Relâchement réussi sur ${u} → ${v} : d(${v}) passe de ${oldDist === Infinity ? "∞" : oldDist} à ${candidate}, prédécesseur(${v}) = "${u}".`,
        });

        if (heap.has(v)) {
          heap.decreaseKey(v, candidate);
        } else {
          heap.insert(v, candidate);
        }
      } else {
        pushEvent({
          type: "RELAX_FAIL",
          nodeId: u,
          targetNodeId: v,
          edgeId: edge.id,
          edgeWeight: w,
          oldDistance: oldDist,
          candidateDistance: candidate,
          activeEdgeIds: [edge.id],
          message: `Relâchement sans effet sur ${u} → ${v} : ${candidate} ≥ ${oldDist === Infinity ? "∞" : oldDist}. La distance de "${v}" reste inchangée.`,
        });
      }
    }

    settled.add(u);
    nodesProcessed++;
    nodeStatuses[u] = u === sourceId ? "source" : "settled";

    pushEvent({
      type: "NODE_SETTLED",
      nodeId: u,
      newDistance: distances[u],
      message: `Le sommet "${u}" est définitivement traité (distance retenue : ${distances[u]}).`,
    });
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
    message:
      hasNeg && forceRunOnNegative
        ? `Exécution forcée de Dijkstra terminée (${nodesProcessed} sommets traités, ${relaxationsSucceeded} relaxations). Attention : résultats non garantis optimaux en raison des poids négatifs.`
        : `Algorithme de Dijkstra terminé : ${nodesProcessed} sommet(s) traité(s), ${relaxationsSucceeded} relaxation(s) réussie(s).`,
  });

  const elapsed = Number((nowMs() - startTime).toFixed(3));

  return {
    algorithm: "dijkstra",
    graphId: graph.id,
    sourceId,
    targetId: resolvedTarget,
    status: "completed",
    hasNegativeWeights: hasNeg,
    forcedOnNegative: hasNeg && forceRunOnNegative,
    hasNegativeCycle: false,
    negativeCycleNodes: [],
    negativeCycleEdges: [],
    distances,
    predecessors,
    paths,
    targetPath,
    targetDistance,
    events,
    warningMessage,
    metrics: {
      nodeCount: graph.nodes.length,
      edgeCount: graph.edges.length,
      nodesProcessed,
      edgesExamined,
      relaxationsSucceeded,
      heapOperations: heap.getOperationCount(),
      heapSwaps: heap.getSwapCount(),
      passesCompleted: nodesProcessed,
      executionTimeMs: elapsed,
      theoreticalComplexity: "O((V + E) log V)",
    },
  };
}

import type {
  AlgorithmType,
  Graph,
  GraphEdge,
  GraphValidationError,
  GraphValidationResult,
} from "./types";

export function hasNegativeWeights(graph: Graph): boolean {
  return graph.edges.some((edge) => edge.weight < 0);
}

export function getNegativeEdges(graph: Graph): GraphEdge[] {
  return graph.edges.filter((edge) => edge.weight < 0);
}

export function validateGraph(
  graph: Graph,
  algorithm: AlgorithmType,
  sourceId?: string,
  targetId?: string
): GraphValidationResult {
  const errors: GraphValidationError[] = [];
  const warnings: GraphValidationError[] = [];

  if (!graph.nodes || graph.nodes.length === 0) {
    errors.push({
      code: "EMPTY_GRAPH",
      message: "Le graphe doit contenir au moins un sommet.",
      severity: "error",
    });
  }

  const nodeIds = new Set<string>();
  for (const node of graph.nodes) {
    if (!node.id || !node.id.trim()) {
      errors.push({
        code: "INVALID_NODE_ID",
        message: "Un sommet possède un identifiant vide.",
        severity: "error",
      });
    } else if (nodeIds.has(node.id)) {
      errors.push({
        code: "DUPLICATE_NODE_ID",
        message: `Identifiant de sommet dupliqué : "${node.id}".`,
        severity: "error",
      });
    } else {
      nodeIds.add(node.id);
    }
  }

  const edgeIds = new Set<string>();
  const negativeEdges: GraphEdge[] = [];

  for (const edge of graph.edges) {
    if (!edge.id || edgeIds.has(edge.id)) {
      errors.push({
        code: "INVALID_EDGE_ID",
        message: `Identifiant d'arête invalide ou dupliqué : "${edge.id}".`,
        severity: "error",
      });
    } else {
      edgeIds.add(edge.id);
    }

    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
      errors.push({
        code: "DANGLING_EDGE",
        message: `L'arête "${edge.id}" référence un sommet inexistant (${edge.source} → ${edge.target}).`,
        severity: "error",
      });
    }

    if (typeof edge.weight !== "number" || Number.isNaN(edge.weight) || !Number.isFinite(edge.weight)) {
      errors.push({
        code: "INVALID_WEIGHT",
        message: `Le poids de l'arête ${edge.source} → ${edge.target} n'est pas un nombre valide.`,
        severity: "error",
      });
    } else if (edge.weight < 0) {
      negativeEdges.push(edge);
    }
  }

  if (sourceId && !nodeIds.has(sourceId)) {
    errors.push({
      code: "MISSING_SOURCE",
      message: `Le sommet source "${sourceId}" n'existe pas dans le graphe.`,
      severity: "error",
    });
  }

  if (targetId && !nodeIds.has(targetId)) {
    errors.push({
      code: "MISSING_TARGET",
      message: `Le sommet destination "${targetId}" n'existe pas dans le graphe.`,
      severity: "error",
    });
  }

  if (negativeEdges.length > 0 && algorithm === "dijkstra") {
    warnings.push({
      code: "NEGATIVE_WEIGHTS_DIJKSTRA",
      message: `Ce graphe contient ${negativeEdges.length} arête(s) à poids négatif. Dijkstra ne garantit pas la correction sur des poids négatifs — utilisez Bellman-Ford.`,
      severity: "warning",
    });
  }

  return {
    valid: errors.length === 0,
    hasNegativeWeights: negativeEdges.length > 0,
    negativeEdges,
    errors,
    warnings,
  };
}

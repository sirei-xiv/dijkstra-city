export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  geo?: GeoPoint;
  district?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight: number;
  directed?: boolean;
  roadName?: string;
}

export interface Graph {
  id: string;
  name: string;
  description: string;
  directed: boolean;
  defaultSource: string;
  defaultTarget?: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  category: "reference" | "urban" | "custom";
  tags?: string[];
  updatedAt?: string;
}

export type AlgorithmType = "dijkstra" | "bellman-ford";

export type NodeStatus =
  | "unvisited"
  | "source"
  | "discovered"
  | "current"
  | "settled"
  | "path"
  | "negative-cycle";

export interface HeapEntry {
  nodeId: string;
  priority: number;
}

export type HeapOperationType =
  | "insert"
  | "extractMin"
  | "decreaseKey"
  | "heapifyUp"
  | "heapifyDown";

export type HeapSubEventType =
  | "HEAP_INSERT"
  | "HEAP_EXTRACT_MIN"
  | "HEAP_DECREASE_KEY"
  | "HEAP_COMPARE"
  | "HEAP_SWAP"
  | "HEAP_NO_SWAP";

export interface HeapSubEvent {
  subEventType: HeapSubEventType;
  operation: HeapOperationType;
  nodeId: string;
  priority: number;
  previousPriority?: number;
  activeIndex?: number;
  parentIndex?: number;
  childIndices?: number[];
  swappedIndices?: [number, number];
  swapCount: number;
  heapBefore: HeapEntry[];
  heapAfter: HeapEntry[];
  message: string;
}

export type AlgorithmEventType =
  | "INIT"
  | "NEGATIVE_WEIGHT_WARNING"
  | "HEAP_OPERATION"
  | "NODE_EXTRACT"
  | "EDGE_EXAMINE"
  | "RELAX_SUCCESS"
  | "RELAX_FAIL"
  | "RELAX_SKIPPED_SETTLED"
  | "NODE_SETTLED"
  | "PASS_START"
  | "PASS_END"
  | "EARLY_STOP"
  | "NEGATIVE_CYCLE_CHECK"
  | "NEGATIVE_CYCLE_DETECTED"
  | "PATH_RECONSTRUCTED"
  | "COMPLETE";

export interface EventMetricsSnapshot {
  nodesProcessed: number;
  edgesExamined: number;
  relaxationsSucceeded: number;
  heapSize: number;
  heapSwaps: number;
  passNumber: number;
}

export interface AlgorithmEvent {
  id: string;
  step: number;
  type: AlgorithmEventType;
  algorithm: AlgorithmType;
  nodeId?: string;
  targetNodeId?: string;
  edgeId?: string;
  edgeWeight?: number;
  oldDistance?: number;
  newDistance?: number;
  candidateDistance?: number;
  passNumber?: number;
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
  nodeStatuses: Record<string, NodeStatus>;
  activeEdgeIds: string[];
  relaxedEdgeIds: string[];
  pathEdgeIds: string[];
  pathNodeIds: string[];
  heapSnapshot: HeapEntry[];
  heapEvent?: HeapSubEvent;
  metricsSnapshot: EventMetricsSnapshot;
  message: string;
}

export interface ExecutionMetrics {
  nodeCount: number;
  edgeCount: number;
  nodesProcessed: number;
  edgesExamined: number;
  relaxationsSucceeded: number;
  heapOperations: number;
  heapSwaps: number;
  passesCompleted: number;
  executionTimeMs: number;
  theoreticalComplexity: string;
}

export interface AlgorithmResult {
  algorithm: AlgorithmType;
  graphId: string;
  sourceId: string;
  targetId?: string;
  status: "completed" | "warning_blocked" | "negative_cycle";
  hasNegativeWeights: boolean;
  forcedOnNegative: boolean;
  hasNegativeCycle: boolean;
  negativeCycleNodes: string[];
  negativeCycleEdges: string[];
  distances: Record<string, number>;
  predecessors: Record<string, string | null>;
  paths: Record<string, string[]>;
  targetPath: string[] | null;
  targetDistance: number | null;
  events: AlgorithmEvent[];
  metrics: ExecutionMetrics;
  warningMessage?: string;
}

export interface GraphValidationError {
  code: string;
  message: string;
  severity: "error" | "warning";
}

export interface GraphValidationResult {
  valid: boolean;
  hasNegativeWeights: boolean;
  negativeEdges: GraphEdge[];
  errors: GraphValidationError[];
  warnings: GraphValidationError[];
}

export interface DijkstraOptions {
  targetId?: string;
  forceRunOnNegative?: boolean;
}

export interface BellmanFordOptions {
  targetId?: string;
}

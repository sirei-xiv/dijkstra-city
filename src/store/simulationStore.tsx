"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  GRAPH_A,
  REFERENCE_GRAPHS,
  getReferenceGraphById,
} from "@/data/graphs/referenceGraphs";
import { runAlgorithm } from "@/engine";
import type {
  AlgorithmEvent,
  AlgorithmResult,
  AlgorithmType,
  Graph,
} from "@/engine/types";

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;
export type PlaybackStatus = "ready" | "running" | "paused" | "completed" | "warning";

export interface ExecutionHistoryItem {
  id: string;
  timestamp: string;
  graphId: string;
  graphName: string;
  algorithm: AlgorithmType;
  sourceId: string;
  targetId?: string;
  status: AlgorithmResult["status"];
  targetDistance: number | null;
  targetPath: string[] | null;
  nodesProcessed: number;
  relaxationsSucceeded: number;
  executionTimeMs: number;
  theoreticalComplexity: string;
}

export interface ToastNotification {
  id: string;
  type: "success" | "info" | "warning" | "error";
  message: string;
}

export interface ExecuteOverrides {
  graph?: Graph;
  graphId?: string;
  algorithm?: AlgorithmType;
  sourceId?: string;
  targetId?: string;
  forceRunOnNegative?: boolean;
  autoPlay?: boolean;
  jumpToEnd?: boolean;
}

interface SimulationContextValue {
  graphs: Graph[];
  activeGraphId: string;
  activeGraph: Graph;
  algorithm: AlgorithmType;
  sourceId: string;
  targetId: string | undefined;
  forceRunOnNegative: boolean;
  result: AlgorithmResult | null;
  currentStepIndex: number;
  currentEvent: AlgorithmEvent | null;
  playbackStatus: PlaybackStatus;
  speed: PlaybackSpeed;
  history: ExecutionHistoryItem[];
  notifications: ToastNotification[];

  selectGraph: (graphId: string) => void;
  setAlgorithm: (algo: AlgorithmType) => void;
  setSourceId: (id: string) => void;
  setTargetId: (id: string | undefined) => void;
  setForceRunOnNegative: (val: boolean) => void;
  execute: (overrides?: ExecuteOverrides) => AlgorithmResult | null;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextStep: () => void;
  prevStep: () => void;
  restart: () => void;
  seekToStep: (index: number) => void;
  jumpToEnd: () => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  saveGraph: (graph: Graph) => void;
  updateGraph: (graph: Graph) => void;
  deleteCustomGraph: (graphId: string) => void;
  resetReferenceGraph: (graphId: string) => void;
  pushNotification: (type: ToastNotification["type"], message: string) => void;
  dismissNotification: (id: string) => void;
}

const STORAGE_KEY = "dijkstra-city-custom-graphs-v1";

const SimulationContext = createContext<SimulationContextValue | null>(null);

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [graphs, setGraphs] = useState<Graph[]>(() =>
    REFERENCE_GRAPHS.map((g) => ({
      ...g,
      nodes: g.nodes.map((n) => ({ ...n })),
      edges: g.edges.map((e) => ({ ...e })),
    }))
  );
  const [activeGraphId, setActiveGraphId] = useState<string>(GRAPH_A.id);
  const [algorithm, setAlgorithmState] = useState<AlgorithmType>("dijkstra");
  const [sourceId, setSourceIdState] = useState<string>(GRAPH_A.defaultSource);
  const [targetId, setTargetIdState] = useState<string | undefined>(
    GRAPH_A.defaultTarget
  );
  const [forceRunOnNegative, setForceRunOnNegative] = useState<boolean>(false);

  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [playbackStatus, setPlaybackStatus] = useState<PlaybackStatus>("ready");
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [history, setHistory] = useState<ExecutionHistoryItem[]>([]);
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  // Load saved custom graphs from localStorage once on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Graph[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setGraphs((prev) => {
            const refIds = new Set(prev.map((g) => g.id));
            const customs = parsed.filter((g) => g && g.id && !refIds.has(g.id));
            return [...prev, ...customs];
          });
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistCustomGraphs = useCallback((allGraphs: Graph[]) => {
    try {
      const customs = allGraphs.filter((g) => g.category === "custom");
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customs));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const pushNotification = useCallback(
    (type: ToastNotification["type"], message: string) => {
      const id = `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [...prev.slice(-3), { id, type, message }]);
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 5000);
    },
    []
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const activeGraph = useMemo(() => {
    return graphs.find((g) => g.id === activeGraphId) ?? graphs[0];
  }, [graphs, activeGraphId]);

  const currentEvent = useMemo(() => {
    if (!result || result.events.length === 0) return null;
    const clamped = Math.min(
      Math.max(0, currentStepIndex),
      result.events.length - 1
    );
    return result.events[clamped];
  }, [result, currentStepIndex]);

  const selectGraph = useCallback(
    (graphId: string) => {
      const found = graphs.find((g) => g.id === graphId);
      if (!found) return;
      setActiveGraphId(found.id);
      setSourceIdState(found.defaultSource || found.nodes[0]?.id || "");
      setTargetIdState(found.defaultTarget);
      setResult(null);
      setCurrentStepIndex(0);
      setPlaybackStatus("ready");
      setForceRunOnNegative(false);
    },
    [graphs]
  );

  const setAlgorithm = useCallback((algo: AlgorithmType) => {
    setAlgorithmState(algo);
    setResult(null);
    setCurrentStepIndex(0);
    setPlaybackStatus("ready");
  }, []);

  const setSourceId = useCallback((id: string) => {
    setSourceIdState(id);
    setResult(null);
    setCurrentStepIndex(0);
    setPlaybackStatus("ready");
  }, []);

  const setTargetId = useCallback((id: string | undefined) => {
    setTargetIdState(id);
    setResult(null);
    setCurrentStepIndex(0);
    setPlaybackStatus("ready");
  }, []);

  const execute = useCallback(
    (overrides?: ExecuteOverrides): AlgorithmResult | null => {
      const targetGraph =
        overrides?.graph ??
        (overrides?.graphId
          ? graphs.find((g) => g.id === overrides.graphId) ?? activeGraph
          : activeGraph);
      const algo = overrides?.algorithm ?? algorithm;
      const src =
        overrides?.sourceId ??
        (overrides?.graphId || overrides?.graph
          ? targetGraph.defaultSource
          : sourceId);
      const tgt =
        overrides && "targetId" in overrides
          ? overrides.targetId
          : overrides?.graphId || overrides?.graph
            ? targetGraph.defaultTarget
            : targetId;
      const forceNeg = overrides?.forceRunOnNegative ?? forceRunOnNegative;

      if (overrides?.graphId && overrides.graphId !== activeGraphId) {
        setActiveGraphId(overrides.graphId);
      }
      if (overrides?.algorithm) setAlgorithmState(overrides.algorithm);
      if (src !== sourceId) setSourceIdState(src);
      if (tgt !== targetId) setTargetIdState(tgt);
      if (overrides?.forceRunOnNegative !== undefined) {
        setForceRunOnNegative(overrides.forceRunOnNegative);
      }

      try {
        const res = runAlgorithm(targetGraph, algo, src, {
          targetId: tgt,
          forceRunOnNegative: forceNeg,
        });

        setResult(res);
        const finalIdx = Math.max(0, res.events.length - 1);

        if (res.status === "warning_blocked") {
          setCurrentStepIndex(finalIdx);
          setPlaybackStatus("warning");
          pushNotification(
            "warning",
            "Poids négatif détecté : Dijkstra ne garantit pas l'optimalité."
          );
        } else if (overrides?.jumpToEnd) {
          setCurrentStepIndex(finalIdx);
          setPlaybackStatus(
            res.status === "negative_cycle" ? "warning" : "completed"
          );
        } else if (overrides?.autoPlay) {
          setCurrentStepIndex(0);
          setPlaybackStatus("running");
        } else {
          setCurrentStepIndex(0);
          setPlaybackStatus("paused");
        }

        if (res.status === "negative_cycle") {
          pushNotification(
            "error",
            `Cycle négatif détecté sur ${targetGraph.name} !`
          );
        } else if (res.status === "completed" && !res.forcedOnNegative) {
          pushNotification(
            "success",
            `${algo === "dijkstra" ? "Dijkstra" : "Bellman-Ford"} exécuté (${res.events.length} étapes).`
          );
        }

        const item: ExecutionHistoryItem = {
          id: `run-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }),
          graphId: targetGraph.id,
          graphName: targetGraph.name,
          algorithm: algo,
          sourceId: src,
          targetId: tgt,
          status: res.status,
          targetDistance: res.targetDistance,
          targetPath: res.targetPath,
          nodesProcessed: res.metrics.nodesProcessed,
          relaxationsSucceeded: res.metrics.relaxationsSucceeded,
          executionTimeMs: res.metrics.executionTimeMs,
          theoreticalComplexity: res.metrics.theoreticalComplexity,
        };
        setHistory((prev) => [item, ...prev.slice(0, 14)]);

        return res;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Erreur lors de l'exécution de l'algorithme.";
        pushNotification("error", msg);
        return null;
      }
    },
    [
      graphs,
      activeGraph,
      activeGraphId,
      algorithm,
      sourceId,
      targetId,
      forceRunOnNegative,
      pushNotification,
    ]
  );

  // Playback timer
  useEffect(() => {
    if (playbackStatus !== "running" || !result) return;
    if (currentStepIndex >= result.events.length - 1) {
      setPlaybackStatus(
        result.status === "negative_cycle" || result.status === "warning_blocked"
          ? "warning"
          : "completed"
      );
      return;
    }

    const delayMs = Math.max(90, Math.round(780 / speed));
    const timer = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        const next = prev + 1;
        if (next >= result.events.length - 1) {
          setPlaybackStatus(
            result.status === "negative_cycle" ||
              result.status === "warning_blocked"
              ? "warning"
              : "completed"
          );
          return result.events.length - 1;
        }
        return next;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [playbackStatus, currentStepIndex, result, speed]);

  const play = useCallback(() => {
    if (!result) {
      execute({ autoPlay: true });
      return;
    }
    if (currentStepIndex >= result.events.length - 1) {
      setCurrentStepIndex(0);
    }
    setPlaybackStatus("running");
  }, [result, currentStepIndex, execute]);

  const pause = useCallback(() => {
    if (playbackStatus === "running") {
      setPlaybackStatus("paused");
    }
  }, [playbackStatus]);

  const togglePlay = useCallback(() => {
    if (playbackStatus === "running") {
      pause();
    } else {
      play();
    }
  }, [playbackStatus, pause, play]);

  const nextStep = useCallback(() => {
    if (!result) {
      execute({ autoPlay: false });
      return;
    }
    setPlaybackStatus((prev) => (prev === "running" ? "paused" : prev));
    setCurrentStepIndex((prev) => {
      const next = Math.min(prev + 1, result.events.length - 1);
      if (next === result.events.length - 1) {
        setPlaybackStatus(
          result.status === "negative_cycle" ||
            result.status === "warning_blocked"
            ? "warning"
            : "completed"
        );
      }
      return next;
    });
  }, [result, execute]);

  const prevStep = useCallback(() => {
    if (!result) return;
    setPlaybackStatus("paused");
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, [result]);

  const restart = useCallback(() => {
    if (!result) return;
    setPlaybackStatus("paused");
    setCurrentStepIndex(0);
  }, [result]);

  const seekToStep = useCallback(
    (index: number) => {
      if (!result) return;
      const clamped = Math.min(Math.max(0, index), result.events.length - 1);
      setCurrentStepIndex(clamped);
      if (clamped === result.events.length - 1) {
        setPlaybackStatus(
          result.status === "negative_cycle" ||
            result.status === "warning_blocked"
            ? "warning"
            : "completed"
        );
      } else if (playbackStatus === "completed") {
        setPlaybackStatus("paused");
      }
    },
    [result, playbackStatus]
  );

  const jumpToEnd = useCallback(() => {
    if (!result) {
      execute({ jumpToEnd: true });
      return;
    }
    setCurrentStepIndex(Math.max(0, result.events.length - 1));
    setPlaybackStatus(
      result.status === "negative_cycle" || result.status === "warning_blocked"
        ? "warning"
        : "completed"
    );
  }, [result, execute]);

  const saveGraph = useCallback(
    (newGraph: Graph) => {
      const tagged: Graph = {
        ...newGraph,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setGraphs((prev) => {
        const exists = prev.some((g) => g.id === tagged.id);
        const next = exists
          ? prev.map((g) => (g.id === tagged.id ? tagged : g))
          : [...prev, tagged];
        persistCustomGraphs(next);
        return next;
      });
      setActiveGraphId(tagged.id);
      setSourceIdState(tagged.defaultSource || tagged.nodes[0]?.id || "");
      setTargetIdState(tagged.defaultTarget);
      setResult(null);
      setCurrentStepIndex(0);
      setPlaybackStatus("ready");
      pushNotification("success", `Graphe "${tagged.name}" enregistré.`);
    },
    [persistCustomGraphs, pushNotification]
  );

  const updateGraph = useCallback(
    (updated: Graph) => {
      const tagged: Graph = {
        ...updated,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setGraphs((prev) => {
        const next = prev.map((g) => (g.id === tagged.id ? tagged : g));
        persistCustomGraphs(next);
        return next;
      });
      if (tagged.id === activeGraphId) {
        // Invalidate previous execution cleanly per spec
        setResult(null);
        setCurrentStepIndex(0);
        setPlaybackStatus("ready");
        if (!tagged.nodes.some((n) => n.id === sourceId)) {
          setSourceIdState(tagged.nodes[0]?.id ?? "");
        }
        if (targetId && !tagged.nodes.some((n) => n.id === targetId)) {
          setTargetIdState(undefined);
        }
      }
    },
    [activeGraphId, sourceId, targetId, persistCustomGraphs]
  );

  const deleteCustomGraph = useCallback(
    (graphId: string) => {
      setGraphs((prev) => {
        const next = prev.filter(
          (g) => g.id !== graphId || g.category !== "custom"
        );
        persistCustomGraphs(next);
        return next;
      });
      if (activeGraphId === graphId) {
        setActiveGraphId(GRAPH_A.id);
        setSourceIdState(GRAPH_A.defaultSource);
        setTargetIdState(GRAPH_A.defaultTarget);
        setResult(null);
        setCurrentStepIndex(0);
        setPlaybackStatus("ready");
      }
      pushNotification("info", "Graphe personnalisé supprimé.");
    },
    [activeGraphId, persistCustomGraphs, pushNotification]
  );

  const resetReferenceGraph = useCallback(
    (graphId: string) => {
      const original = getReferenceGraphById(graphId);
      if (!original) return;
      const cloned: Graph = {
        ...original,
        nodes: original.nodes.map((n) => ({ ...n })),
        edges: original.edges.map((e) => ({ ...e })),
      };
      updateGraph(cloned);
      pushNotification(
        "info",
        `Graphe de référence "${original.name}" réinitialisé.`
      );
    },
    [updateGraph, pushNotification]
  );

  const value: SimulationContextValue = {
    graphs,
    activeGraphId,
    activeGraph,
    algorithm,
    sourceId,
    targetId,
    forceRunOnNegative,
    result,
    currentStepIndex,
    currentEvent,
    playbackStatus,
    speed,
    history,
    notifications,
    selectGraph,
    setAlgorithm,
    setSourceId,
    setTargetId,
    setForceRunOnNegative,
    execute,
    play,
    pause,
    togglePlay,
    nextStep,
    prevStep,
    restart,
    seekToStep,
    jumpToEnd,
    setSpeed,
    saveGraph,
    updateGraph,
    deleteCustomGraph,
    resetReferenceGraph,
    pushNotification,
    dismissNotification,
  };

  return (
    <SimulationContext.Provider value={value}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation(): SimulationContextValue {
  const ctx = useContext(SimulationContext);
  if (!ctx) {
    throw new Error("useSimulation must be used within a SimulationProvider");
  }
  return ctx;
}

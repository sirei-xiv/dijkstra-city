"use client";

import React, { useMemo } from "react";
import { ArrowDownCircle, ArrowUpCircle, Layers, Play, Repeat } from "lucide-react";
import { useSimulation } from "@/store/simulationStore";
import { HeapVisualizerView } from "@/visualization/heap/HeapVisualizerView";
import { GraphCanvas } from "@/visualization/graph/GraphCanvas";

export default function HeapVisualizerPage() {
  const {
    activeGraph,
    algorithm,
    sourceId,
    targetId,
    result,
    currentStepIndex,
    currentEvent,
    execute,
    seekToStep,
  } = useSimulation();

  const isDijkstraRun = result?.algorithm === "dijkstra";

  const heapOnlyIndices = useMemo(() => {
    if (!result || result.algorithm !== "dijkstra") return [];
    const list: Array<{ index: number; label: string; op: string; nodeId: string; priority: number }> = [];
    result.events.forEach((evt, idx) => {
      if (evt.type === "HEAP_OPERATION" && evt.heapEvent) {
        list.push({
          index: idx,
          label: evt.heapEvent.subEventType,
          op: evt.heapEvent.operation,
          nodeId: evt.heapEvent.nodeId,
          priority: evt.heapEvent.priority,
        });
      }
    });
    return list;
  }, [result]);

  const jumpToNextOp = (subType: "HEAP_DECREASE_KEY" | "HEAP_EXTRACT_MIN" | "HEAP_SWAP") => {
    if (!result) return;
    const foundIdx = result.events.findIndex(
      (evt, idx) =>
        idx > currentStepIndex &&
        evt.type === "HEAP_OPERATION" &&
        evt.heapEvent?.subEventType === subType
    );
    if (foundIdx !== -1) {
      seekToStep(foundIdx);
    } else {
      const firstIdx = result.events.findIndex(
        (evt) =>
          evt.type === "HEAP_OPERATION" &&
          evt.heapEvent?.subEventType === subType
      );
      if (firstIdx !== -1) seekToStep(firstIdx);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#19C6D8]/35 bg-[#111C2E] text-[#19C6D8]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#EDF3FA]">
              Synchronisation directe avec <span className="font-mono-num text-[#19C6D8]">MinHeap.ts</span>
            </h2>
            <p className="text-xs text-[#94A6BC]">
              Chaque nœud et chaque indice reflètent l&apos;état exact du tas binaire manuel utilisé par Dijkstra.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDijkstraRun ? (
            <>
              <button
                type="button"
                onClick={() => jumpToNextOp("HEAP_EXTRACT_MIN")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2B84B]/40 bg-[#F2B84B]/10 px-3 py-1.5 text-xs font-medium text-[#F2B84B] hover:bg-[#F2B84B]/20"
              >
                <ArrowUpCircle className="h-3.5 w-3.5" />
                Prochain extractMin
              </button>
              <button
                type="button"
                onClick={() => jumpToNextOp("HEAP_DECREASE_KEY")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#27C98B]/40 bg-[#27C98B]/10 px-3 py-1.5 text-xs font-medium text-[#27C98B] hover:bg-[#27C98B]/20"
              >
                <ArrowDownCircle className="h-3.5 w-3.5" />
                Prochain decreaseKey
              </button>
              <button
                type="button"
                onClick={() => jumpToNextOp("HEAP_SWAP")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/10 px-3 py-1.5 text-xs font-medium text-[#A78BFA] hover:bg-[#A78BFA]/20"
              >
                <Repeat className="h-3.5 w-3.5" />
                Prochain échange
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                execute({
                  algorithm: "dijkstra",
                  autoPlay: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3.5 py-2 text-xs font-semibold text-[#0B1120] hover:bg-[#38D6E6]"
            >
              <Play className="h-3.5 w-3.5" />
              Lancer Dijkstra sur {activeGraph.name}
            </button>
          )}
        </div>
      </div>

      {algorithm === "bellman-ford" && !isDijkstraRun && (
        <div className="rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/10 px-4 py-3 text-xs text-[#EDF3FA]">
          Bellman-Ford n&apos;utilise pas de file de priorité (tas binaire) : il relâche toutes les arêtes sur{" "}
          <span className="font-mono-num">|V| - 1</span> passes. Cliquez sur{" "}
          <strong>Lancer Dijkstra</strong> ci-dessus pour inspecter le tas binaire minimum en direct.
        </div>
      )}

      {/* Main Split: Heap Tree + Array + Inspector (Left) & Synchronized Graph + Operations List (Right) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <HeapVisualizerView
          heap={isDijkstraRun ? currentEvent?.heapSnapshot ?? [] : []}
          heapEvent={isDijkstraRun ? currentEvent?.heapEvent : undefined}
          totalSwaps={isDijkstraRun ? currentEvent?.metricsSnapshot.heapSwaps ?? 0 : 0}
        />

        <div className="flex flex-col gap-4">
          {/* Mini Synchronized Graph View */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#EDF3FA]">
                État synchronisé du graphe
              </span>
              <span className="font-mono-num text-[11px] text-[#94A6BC]">
                Étape {currentEvent?.step ?? 0}
              </span>
            </div>
            <GraphCanvas
              graph={activeGraph}
              event={isDijkstraRun ? currentEvent : null}
              sourceId={sourceId}
              targetId={targetId}
              heightClass="h-[225px]"
              compact
            />
          </div>

          {/* Clickable Heap Operation Timeline */}
          <div className="overflow-hidden rounded-xl border border-[#293B51] bg-[#172438]">
            <div className="flex items-center justify-between border-b border-[#293B51] px-4 py-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
                Historique des opérations du tas
              </h3>
              <span className="font-mono-num text-[11px] text-[#19C6D8]">
                {heapOnlyIndices.length} ops
              </span>
            </div>
            <div className="max-h-[295px] divide-y divide-[#293B51]/50 overflow-y-auto">
              {heapOnlyIndices.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#94A6BC]">
                  Aucune opération tas enregistrée pour le moment.
                </div>
              ) : (
                heapOnlyIndices.map((item) => {
                  const active = item.index === currentStepIndex;
                  return (
                    <button
                      key={`hop-${item.index}`}
                      type="button"
                      onClick={() => seekToStep(item.index)}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition ${
                        active
                          ? "bg-[#19C6D8]/15 text-[#19C6D8]"
                          : "text-[#EDF3FA] hover:bg-[#111C2E]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-[10px] text-[#94A6BC]">
                          #{item.index + 1}
                        </span>
                        <span className="font-mono-num font-semibold">
                          {item.op}
                        </span>
                      </div>
                      <span className="font-mono-num text-[11px] text-[#94A6BC]">
                        {item.nodeId} (d={item.priority})
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

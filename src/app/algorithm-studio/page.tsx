"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  FastForward,
  Info,
  Layers,
  Play,
  ShieldAlert,
} from "lucide-react";
import { useSimulation } from "@/store/simulationStore";
import { GraphCanvas } from "@/visualization/graph/GraphCanvas";
import { DistanceTable } from "@/components/algorithm/DistanceTable";
import { EventLogPanel } from "@/components/algorithm/EventLogPanel";
import { hasNegativeWeights, validateGraph } from "@/engine/validation";
import type { GraphEdge, GraphNode } from "@/engine/types";
import { formatDistance, getNodeStatusLabel } from "@/utils/format";

export default function AlgorithmStudioPage() {
  const {
    activeGraph,
    algorithm,
    sourceId,
    targetId,
    forceRunOnNegative,
    result,
    currentStepIndex,
    currentEvent,
    setAlgorithm,
    setSourceId,
    setTargetId,
    setForceRunOnNegative,
    execute,
    seekToStep,
  } = useSimulation();

  const [inspectedNode, setInspectedNode] = useState<GraphNode | null>(null);
  const [inspectedEdge, setInspectedEdge] = useState<GraphEdge | null>(null);

  const validation = useMemo(
    () => validateGraph(activeGraph, algorithm, sourceId, targetId),
    [activeGraph, algorithm, sourceId, targetId]
  );

  const graphHasNeg = hasNegativeWeights(activeGraph);
  const isAtFinalStep =
    result !== null && currentStepIndex === result.events.length - 1;

  const complexityLabel =
    algorithm === "dijkstra" ? "O((V + E) log V)" : "O(V × E)";

  return (
    <div className="flex flex-col gap-4">
      {/* Configuration Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Source Selector */}
          <label className="flex items-center gap-2 text-xs text-[#94A6BC]">
            <span>Source</span>
            <select
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              className="rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 font-mono-num text-xs font-semibold text-[#478BFF] outline-none focus:border-[#19C6D8]"
            >
              {activeGraph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id} {n.label !== n.id ? `— ${n.label}` : ""}
                </option>
              ))}
            </select>
          </label>

          {/* Target Selector */}
          <label className="flex items-center gap-2 text-xs text-[#94A6BC]">
            <span>Destination</span>
            <select
              value={targetId ?? ""}
              onChange={(e) => setTargetId(e.target.value || undefined)}
              className="rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 font-mono-num text-xs font-semibold text-[#27C98B] outline-none focus:border-[#19C6D8]"
            >
              <option value="">Tous les sommets</option>
              {activeGraph.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.id} {n.label !== n.id ? `— ${n.label}` : ""}
                </option>
              ))}
            </select>
          </label>

          {/* Theoretical Complexity Pill */}
          <div className="rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 font-mono-num text-xs">
            <span className="text-[#94A6BC]">Complexité : </span>
            <span
              className={
                algorithm === "dijkstra" ? "text-[#19C6D8]" : "text-[#A78BFA]"
              }
            >
              {complexityLabel}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {algorithm === "dijkstra" && (
            <Link
              href="/heap-visualizer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 text-xs font-medium text-[#19C6D8] transition hover:border-[#19C6D8]/50"
            >
              <Layers className="h-3.5 w-3.5" />
              Voir le Tas
            </Link>
          )}
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => execute({ autoPlay: true })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3.5 py-1.5 text-xs font-semibold text-[#0B1120] transition hover:bg-[#38D6E6] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            Lancer (Pas à pas)
          </button>
          <button
            type="button"
            disabled={!validation.valid}
            onClick={() => execute({ jumpToEnd: true })}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#27C98B]/45 bg-[#27C98B]/15 px-3 py-1.5 text-xs font-semibold text-[#27C98B] transition hover:bg-[#27C98B]/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FastForward className="h-3.5 w-3.5" />
            Résultat complet
          </button>
        </div>
      </section>

      {/* Negative Weight Warning Banner for Dijkstra */}
      {graphHasNeg && algorithm === "dijkstra" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F05D68]/45 bg-[#F05D68]/10 px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F05D68]" />
            <div>
              <div className="font-semibold text-[#F05D68]">
                Avertissement scientifique : Poids négatif détecté sur {activeGraph.name}
              </div>
              <p className="mt-0.5 text-[#EDF3FA]/85">
                Dijkstra ne garantit pas la correction lorsque des arêtes ont un poids négatif. Basculez vers Bellman-Ford pour le résultat exact, ou forcez l&apos;exécution pédagogique pour observer l&apos;erreur gloutonne.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAlgorithm("bellman-ford");
                execute({ algorithm: "bellman-ford", autoPlay: true });
              }}
              className="rounded-lg bg-[#A78BFA] px-3 py-1.5 font-semibold text-[#0B1120] transition hover:bg-[#B8A0FB]"
            >
              Basculer vers Bellman-Ford
            </button>
            <button
              type="button"
              onClick={() => {
                setForceRunOnNegative(true);
                execute({ forceRunOnNegative: true, autoPlay: true });
              }}
              className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                forceRunOnNegative
                  ? "border-[#F2B84B] bg-[#F2B84B]/20 text-[#F2B84B]"
                  : "border-[#F05D68]/50 bg-[#172438] text-[#F05D68] hover:bg-[#F05D68]/15"
              }`}
            >
              Forcer Dijkstra (Démo erreur)
            </button>
          </div>
        </div>
      )}

      {/* Negative Cycle Detected Banner */}
      {result?.hasNegativeCycle && isAtFinalStep && (
        <div className="flex items-start gap-3 rounded-xl border border-[#F05D68]/60 bg-[#F05D68]/15 px-4 py-3 text-xs">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F05D68]" />
          <div>
            <div className="font-bold text-[#F05D68]">
              CYCLE DE POIDS NÉGATIF DÉTECTÉ (NEGATIVE_CYCLE_DETECTED)
            </div>
            <p className="mt-0.5 text-[#EDF3FA]">
              La |V|-ième passe de Bellman-Ford a détecté un cycle absorbant accessible depuis{" "}
              <span className="font-mono-num font-semibold">{sourceId}</span>. Les sommets affectés (
              <span className="font-mono-num font-bold text-[#F05D68]">
                {result.negativeCycleNodes.join(", ")}
              </span>
              ) ont une distance tendant vers <span className="font-mono-num font-bold">-∞</span> : aucun plus court chemin fini n&apos;est défini.
            </p>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        {/* Left: Graph Canvas + Inspection Drawer */}
        <div className="flex flex-col gap-3">
          <GraphCanvas
            graph={activeGraph}
            event={currentEvent}
            sourceId={sourceId}
            targetId={targetId}
            selectedNodeId={inspectedNode?.id}
            selectedEdgeId={inspectedEdge?.id}
            heightClass="h-[440px]"
            onNodeClick={(node) => {
              setInspectedNode(node);
              setInspectedEdge(null);
            }}
            onEdgeClick={(edge) => {
              setInspectedEdge(edge);
              setInspectedNode(null);
            }}
          />

          {/* Selected Node or Edge Context Bar */}
          {(inspectedNode || inspectedEdge) && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#19C6D8]/35 bg-[#172438] px-4 py-2.5 text-xs">
              {inspectedNode ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1.5 font-semibold text-[#19C6D8]">
                    <Info className="h-3.5 w-3.5" />
                    Sommet {inspectedNode.id}
                    {inspectedNode.district ? ` (${inspectedNode.district})` : ""}
                  </span>
                  <span className="font-mono-num text-[#EDF3FA]">
                    Distance :{" "}
                    <strong>
                      {formatDistance(currentEvent?.distances[inspectedNode.id])}
                    </strong>
                  </span>
                  <span className="font-mono-num text-[#94A6BC]">
                    Prédécesseur :{" "}
                    <strong className="text-[#EDF3FA]">
                      {currentEvent?.predecessors[inspectedNode.id] ?? "—"}
                    </strong>
                  </span>
                  <span className="text-[#94A6BC]">
                    Statut :{" "}
                    <strong className="text-[#EDF3FA]">
                      {getNodeStatusLabel(
                        currentEvent?.nodeStatuses[inspectedNode.id] ?? "unvisited"
                      )}
                    </strong>
                  </span>
                </div>
              ) : inspectedEdge ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1.5 font-semibold text-[#19C6D8]">
                    <Info className="h-3.5 w-3.5" />
                    Arête {inspectedEdge.source} → {inspectedEdge.target}
                  </span>
                  <span className="font-mono-num">
                    Poids :{" "}
                    <strong
                      className={
                        inspectedEdge.weight < 0
                          ? "text-[#F05D68]"
                          : "text-[#EDF3FA]"
                      }
                    >
                      {inspectedEdge.weight}
                    </strong>
                  </span>
                  {inspectedEdge.roadName && (
                    <span className="text-[#94A6BC]">{inspectedEdge.roadName}</span>
                  )}
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setInspectedNode(null);
                  setInspectedEdge(null);
                }}
                className="text-[11px] text-[#94A6BC] hover:text-[#EDF3FA]"
              >
                Fermer
              </button>
            </div>
          )}

          {/* Final Result Summary Card */}
          {result && isAtFinalStep && result.status === "completed" && (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
                result.forcedOnNegative
                  ? "border-[#F2B84B]/50 bg-[#F2B84B]/10"
                  : "border-[#27C98B]/45 bg-[#27C98B]/10"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {result.forcedOnNegative ? (
                  <AlertTriangle className="h-4 w-4 text-[#F2B84B]" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-[#27C98B]" />
                )}
                <div>
                  <div className="font-semibold text-[#EDF3FA]">
                    {result.targetId ? (
                      result.targetPath ? (
                        <>
                          Chemin vers{" "}
                          <span className="font-mono-num text-[#27C98B]">
                            {result.targetId}
                          </span>{" "}
                          :{" "}
                          <span className="font-mono-num font-bold text-[#27C98B]">
                            {result.targetPath.join(" → ")}
                          </span>{" "}
                          (distance ={" "}
                          <span className="font-mono-num font-bold">
                            {result.targetDistance}
                          </span>
                          )
                        </>
                      ) : (
                        <span className="text-[#F2B84B]">
                          Aucun chemin trouvé de {result.sourceId} vers {result.targetId}.
                        </span>
                      )
                    ) : (
                      `Calcul terminé pour tous les sommets depuis ${result.sourceId}.`
                    )}
                  </div>
                  {result.forcedOnNegative && (
                    <p className="mt-0.5 text-[#F2B84B]">
                      Attention : exécution forcée sur poids négatifs — la distance affichée n&apos;est pas garantie optimale !
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 font-mono-num text-[11px] text-[#94A6BC]">
                <span>
                  Temps mesuré :{" "}
                  <strong className="text-[#EDF3FA]">
                    {result.metrics.executionTimeMs} ms
                  </strong>
                </span>
                <Link
                  href="/comparison"
                  className="inline-flex items-center gap-1 text-[#19C6D8] hover:underline"
                >
                  Comparer <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right: KPI Strip + Dynamic Distance Table */}
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
              <div className="text-[11px] text-[#94A6BC]">Sommets traités</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-[#EDF3FA]">
                {currentEvent?.metricsSnapshot.nodesProcessed ?? 0}
                <span className="text-xs font-normal text-[#94A6BC]">
                  {" "}
                  / {activeGraph.nodes.length}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
              <div className="text-[11px] text-[#94A6BC]">Relaxations réussies</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-[#27C98B]">
                {currentEvent?.metricsSnapshot.relaxationsSucceeded ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
              <div className="text-[11px] text-[#94A6BC]">Arêtes examinées</div>
              <div className="mt-1 font-mono-num text-xl font-bold text-[#F2B84B]">
                {currentEvent?.metricsSnapshot.edgesExamined ?? 0}
              </div>
            </div>
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
              <div className="text-[11px] text-[#94A6BC]">
                {algorithm === "dijkstra" ? "Taille du tas" : "Passe courante"}
              </div>
              <div className="mt-1 font-mono-num text-xl font-bold text-[#19C6D8]">
                {algorithm === "dijkstra"
                  ? currentEvent?.metricsSnapshot.heapSize ?? 0
                  : currentEvent?.metricsSnapshot.passNumber ?? 0}
              </div>
            </div>
          </div>

          <DistanceTable
            graph={activeGraph}
            event={currentEvent}
            sourceId={sourceId}
            onSelectNode={(id) => {
              const found = activeGraph.nodes.find((n) => n.id === id);
              if (found) {
                setInspectedNode(found);
                setInspectedEdge(null);
              }
            }}
          />

          {algorithm === "dijkstra" && currentEvent && (
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-[#19C6D8]">
                  <Cpu className="h-3.5 w-3.5" />
                  Tas Binaire Actuel
                </span>
                <span className="font-mono-num text-[11px] text-[#94A6BC]">
                  {currentEvent.heapSnapshot.length} élément(s)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono-num text-[11px]">
                {currentEvent.heapSnapshot.length === 0 ? (
                  <span className="text-[#94A6BC]">[ vide ]</span>
                ) : (
                  currentEvent.heapSnapshot.map((h, i) => (
                    <span
                      key={`${h.nodeId}-${i}`}
                      className={`rounded border px-2 py-0.5 ${
                        i === 0
                          ? "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                          : "border-[#293B51] bg-[#111C2E] text-[#EDF3FA]"
                      }`}
                    >
                      [{i}] {h.nodeId}:{h.priority}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Pedagogical Event Log */}
      <EventLogPanel
        events={result?.events ?? []}
        currentStepIndex={currentStepIndex}
        onSelectStep={seekToStep}
      />
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Presentation,
  RotateCcw,
  Sliders,
  Sparkles,
} from "lucide-react";
import {
  DEFENSE_SCENARIOS,
  type DefenseScenario,
} from "@/data/scenarios/scenarios";
import { useSimulation } from "@/store/simulationStore";
import { GraphCanvas } from "@/visualization/graph/GraphCanvas";
import { DistanceTable } from "@/components/algorithm/DistanceTable";
import { HeapVisualizerView } from "@/visualization/heap/HeapVisualizerView";
import { EventLogPanel } from "@/components/algorithm/EventLogPanel";
import { runBellmanFord, runDijkstra } from "@/engine";
import { formatDistance } from "@/utils/format";

export default function ScenariosPage() {
  const {
    graphs,
    activeGraph,
    sourceId,
    targetId,
    result,
    currentStepIndex,
    currentEvent,
    execute,
    seekToStep,
    updateGraph,
    resetReferenceGraph,
    pushNotification,
  } = useSimulation();

  const [selectedScenario, setSelectedScenario] = useState<DefenseScenario>(
    DEFENSE_SCENARIOS[0]
  );
  const [presentationFullscreen, setPresentationFullscreen] = useState(false);
  const [juryModeOpen, setJuryModeOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);

  // Jury live edge add state
  const [newEdgeFrom, setNewEdgeFrom] = useState("");
  const [newEdgeTo, setNewEdgeTo] = useState("");
  const [newEdgeWeight, setNewEdgeWeight] = useState("-2");

  const launchScenario = (scenario: DefenseScenario, autoPlay = true) => {
    setSelectedScenario(scenario);
    execute({
      graphId: scenario.graphId,
      algorithm: scenario.algorithm,
      sourceId: scenario.sourceId,
      targetId: scenario.targetId,
      forceRunOnNegative: Boolean(scenario.forceRunOnNegative),
      autoPlay,
    });
  };

  // Comparison results specifically for Scenario S4
  const s4Comparison = useMemo(() => {
    if (selectedScenario.mode !== "comparison") return null;
    const g =
      graphs.find((item) => item.id === selectedScenario.graphId) ?? activeGraph;
    try {
      const dj = runDijkstra(g, selectedScenario.sourceId, {
        targetId: selectedScenario.targetId,
        forceRunOnNegative: true,
      });
      const bf = runBellmanFord(g, selectedScenario.sourceId, {
        targetId: selectedScenario.targetId,
      });
      return { graph: g, dj, bf };
    } catch {
      return null;
    }
  }, [selectedScenario, graphs, activeGraph]);

  // Mode Défi: dynamic explanations derived ONLY from real engine events
  const challengeInsights = useMemo(() => {
    if (!result) return [];
    const insights: Array<{ question: string; answer: string }> = [];

    const firstExtract = result.events.find((e) => e.type === "NODE_EXTRACT");
    if (firstExtract) {
      insights.push({
        question: `Pourquoi le sommet "${firstExtract.nodeId}" a-t-il été extrait en premier ?`,
        answer: `À l'étape #${firstExtract.step}, "${firstExtract.nodeId}" se trouvait à la racine [0] du tas binaire minimum avec la plus petite distance (${formatDistance(firstExtract.newDistance)}).`,
      });
    }

    const successRelax = result.events.find((e) => e.type === "RELAX_SUCCESS");
    if (successRelax) {
      insights.push({
        question: `Pourquoi la distance de "${successRelax.targetNodeId}" a-t-elle changé à l'étape #${successRelax.step} ?`,
        answer: `Via l'arête ${successRelax.nodeId} → ${successRelax.targetNodeId} (poids ${successRelax.edgeWeight}), la distance candidate (${formatDistance(successRelax.candidateDistance)}) était strictement inférieure à l'ancienne valeur (${formatDistance(successRelax.oldDistance)}).`,
      });
    }

    const skipped = result.events.find(
      (e) => e.type === "RELAX_SKIPPED_SETTLED"
    );
    if (skipped) {
      insights.push({
        question: "Pourquoi Dijkstra donne-t-il un résultat faux ici ?",
        answer: `À l'étape #${skipped.step}, l'arête ${skipped.nodeId} → ${skipped.targetNodeId} (poids ${skipped.edgeWeight}) proposait ${formatDistance(skipped.candidateDistance)} < ${formatDistance(skipped.oldDistance)}, mais "${skipped.targetNodeId}" avait déjà été verrouillé comme traité par l'algorithme glouton.`,
      });
    }

    const negCycle = result.events.find(
      (e) => e.type === "NEGATIVE_CYCLE_DETECTED"
    );
    if (negCycle) {
      insights.push({
        question: "Comment le cycle négatif a-t-il été prouvé ?",
        answer: `Lors de la |V|-ième passe (étape #${negCycle.step}), au moins une arête restait relâchable après |V|-1 passes, ce qui prouve mathématiquement l'existence d'un cycle absorbant affectant : ${result.negativeCycleNodes.join(", ")}.`,
      });
    }

    return insights;
  }, [result]);

  const handleJuryWeightChange = (edgeId: string, rawWeight: string) => {
    const parsed = Number(rawWeight);
    if (Number.isNaN(parsed)) return;
    const updated = {
      ...activeGraph,
      edges: activeGraph.edges.map((e) =>
        e.id === edgeId ? { ...e, weight: parsed } : e
      ),
    };
    updateGraph(updated);
    execute({
      graph: updated,
      algorithm: selectedScenario.algorithm,
      sourceId: selectedScenario.sourceId,
      targetId: selectedScenario.targetId,
      forceRunOnNegative: Boolean(selectedScenario.forceRunOnNegative),
      jumpToEnd: true,
    });
  };

  const handleJuryAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(newEdgeWeight);
    if (!newEdgeFrom || !newEdgeTo || newEdgeFrom === newEdgeTo || Number.isNaN(w)) {
      pushNotification("warning", "Sélectionnez deux sommets distincts et un poids valide.");
      return;
    }
    const newEdge = {
      id: `jury-${Date.now()}`,
      source: newEdgeFrom,
      target: newEdgeTo,
      weight: w,
      directed: activeGraph.directed,
      roadName: "Ajout Jury en direct",
    };
    const updated = {
      ...activeGraph,
      edges: [...activeGraph.edges, newEdge],
    };
    updateGraph(updated);
    execute({
      graph: updated,
      algorithm: selectedScenario.algorithm,
      sourceId: selectedScenario.sourceId,
      targetId: selectedScenario.targetId,
      forceRunOnNegative: Boolean(selectedScenario.forceRunOnNegative),
      jumpToEnd: true,
    });
    pushNotification(
      "success",
      `Arête Jury ${newEdgeFrom} → ${newEdgeTo} (${w}) ajoutée et recalculée.`
    );
  };

  return (
    <div
      className={
        presentationFullscreen
          ? "fixed inset-0 z-40 flex flex-col gap-4 overflow-y-auto bg-[#0B1120] p-5"
          : "flex flex-col gap-4"
      }
    >
      {/* Presentation Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#19C6D8]/35 bg-[#172438] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#19C6D8]/40 bg-[#111C2E] text-[#19C6D8]">
            <Presentation className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold tracking-widest text-[#19C6D8]">
              DIJKSTRA CITY — LIVE DEMONSTRATION
            </div>
            <h2 className="text-base font-bold text-[#EDF3FA]">
              Mode Soutenance · 5 Scénarios en 1 clic
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setJuryModeOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              juryModeOpen
                ? "border-[#F2B84B] bg-[#F2B84B]/20 text-[#F2B84B]"
                : "border-[#293B51] bg-[#111C2E] text-[#EDF3FA] hover:border-[#F2B84B]/60"
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            Mode Jury (Édition directe)
          </button>
          <button
            type="button"
            onClick={() => setChallengeOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              challengeOpen
                ? "border-[#A78BFA] bg-[#A78BFA]/20 text-[#A78BFA]"
                : "border-[#293B51] bg-[#111C2E] text-[#EDF3FA] hover:border-[#A78BFA]/60"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Mode Défi (Questions)
          </button>
          <button
            type="button"
            onClick={() => setPresentationFullscreen((f) => !f)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 text-xs font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
          >
            {presentationFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                Quitter plein écran
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                Plein écran
              </>
            )}
          </button>
        </div>
      </div>

      {/* 5 One-Click Scenario Cards */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-5">
        {DEFENSE_SCENARIOS.map((sc) => {
          const isSelected = selectedScenario.id === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => launchScenario(sc, true)}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                isSelected
                  ? "border-[#19C6D8] bg-[#19C6D8]/12 shadow-[0_0_20px_rgba(25,198,216,0.12)]"
                  : "border-[#293B51] bg-[#172438] hover:border-[#19C6D8]/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono-num text-xs font-bold ${
                      sc.id === "S2" || sc.id === "S5"
                        ? "bg-[#F05D68]/20 text-[#F05D68]"
                        : sc.id === "S3"
                          ? "bg-[#A78BFA]/20 text-[#A78BFA]"
                          : "bg-[#19C6D8]/20 text-[#19C6D8]"
                    }`}
                  >
                    {sc.code}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#94A6BC]">
                    <Clock className="h-3 w-3" />
                    {sc.durationLabel}
                  </span>
                </div>
                <div className="mt-2 text-xs font-semibold leading-snug text-[#EDF3FA]">
                  {sc.title}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-[#19C6D8]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Play className="h-3 w-3" />
                  Lancer
                </span>
                <span className="font-mono-num text-[#94A6BC]">
                  {sc.mode === "comparison"
                    ? "Dual"
                    : sc.algorithm === "dijkstra"
                      ? "Dijkstra"
                      : "Bellman-Ford"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Scenario Brief */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
        <div className="max-w-3xl space-y-1.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#19C6D8]" />
            <span className="font-bold text-[#EDF3FA]">
              {selectedScenario.code} — {selectedScenario.title}
            </span>
          </div>
          <p className="text-[#94A6BC]">{selectedScenario.objective}</p>
          <p className="font-mono-num text-[11px] text-[#27C98B]">
            Attendu : {selectedScenario.expectedSummary}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => launchScenario(selectedScenario, false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Pas à pas
          </button>
          <button
            type="button"
            onClick={() =>
              execute({
                graphId: selectedScenario.graphId,
                algorithm: selectedScenario.algorithm,
                sourceId: selectedScenario.sourceId,
                targetId: selectedScenario.targetId,
                forceRunOnNegative: Boolean(selectedScenario.forceRunOnNegative),
                jumpToEnd: true,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#27C98B] px-3 py-1.5 font-semibold text-[#0B1120] hover:bg-[#38DA9C]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Afficher résultat final
          </button>
        </div>
      </div>

      {/* Mode Jury Panel (Live Weight Editing & Edge Creation) */}
      {juryModeOpen && (
        <div className="rounded-xl border border-[#F2B84B]/50 bg-[#172438] p-4 text-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-[#F2B84B]">
              <Sliders className="h-4 w-4" />
              Mode Jury — Modifier un poids ou ajouter une arête en direct sur {activeGraph.name}
            </div>
            <button
              type="button"
              onClick={() => {
                resetReferenceGraph(activeGraph.id);
                launchScenario(selectedScenario, false);
              }}
              className="rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1 text-[11px] text-[#94A6BC] hover:text-[#EDF3FA]"
            >
              Réinitialiser le graphe d&apos;origine
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
            {/* Edit existing edge weights */}
            <div>
              <div className="mb-2 text-[11px] font-semibold uppercase text-[#94A6BC]">
                Modifier un poids existant (recalcul immédiat)
              </div>
              <div className="grid max-h-[160px] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                {activeGraph.edges.map((edge) => (
                  <div
                    key={edge.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5"
                  >
                    <span className="font-mono-num text-[#EDF3FA]">
                      {edge.source}→{edge.target}
                    </span>
                    <input
                      type="number"
                      value={edge.weight}
                      onChange={(e) =>
                        handleJuryWeightChange(edge.id, e.target.value)
                      }
                      className="w-16 rounded border border-[#293B51] bg-[#0B1120] px-2 py-0.5 text-right font-mono-num text-[#19C6D8] outline-none focus:border-[#F2B84B]"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Add new edge live */}
            <form
              onSubmit={handleJuryAddEdge}
              className="rounded-lg border border-[#293B51] bg-[#111C2E] p-3"
            >
              <div className="mb-2 text-[11px] font-semibold uppercase text-[#94A6BC]">
                Ajouter une nouvelle arête
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newEdgeFrom}
                  onChange={(e) => setNewEdgeFrom(e.target.value)}
                  className="rounded border border-[#293B51] bg-[#0B1120] px-2 py-1.5 font-mono-num text-[#EDF3FA]"
                >
                  <option value="">De...</option>
                  {activeGraph.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id}
                    </option>
                  ))}
                </select>
                <select
                  value={newEdgeTo}
                  onChange={(e) => setNewEdgeTo(e.target.value)}
                  className="rounded border border-[#293B51] bg-[#0B1120] px-2 py-1.5 font-mono-num text-[#EDF3FA]"
                >
                  <option value="">Vers...</option>
                  {activeGraph.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={newEdgeWeight}
                  onChange={(e) => setNewEdgeWeight(e.target.value)}
                  placeholder="Poids"
                  className="rounded border border-[#293B51] bg-[#0B1120] px-2 py-1.5 font-mono-num text-[#EDF3FA]"
                />
              </div>
              <button
                type="submit"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F2B84B] px-3 py-1.5 font-semibold text-[#0B1120] hover:bg-[#F5C569]"
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter et relancer l&apos;algorithme
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mode Défi Panel */}
      {challengeOpen && (
        <div className="rounded-xl border border-[#A78BFA]/45 bg-[#172438] p-4 text-xs">
          <div className="mb-2.5 flex items-center gap-2 font-semibold text-[#A78BFA]">
            <HelpCircle className="h-4 w-4" />
            Mode Défi — Réponses générées depuis la trace réelle du moteur
          </div>
          {challengeInsights.length === 0 ? (
            <p className="text-[#94A6BC]">
              Lancez d&apos;abord un scénario pour générer les explications factuelles basées sur les événements exécutés.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {challengeInsights.map((ins, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-[#293B51] bg-[#111C2E] p-3"
                >
                  <div className="font-semibold text-[#EDF3FA]">{ins.question}</div>
                  <p className="mt-1 leading-relaxed text-[#94A6BC]">
                    {ins.answer}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Live Stage */}
      {selectedScenario.mode === "comparison" && s4Comparison ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#19C6D8]/40 bg-[#172438] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-[#19C6D8]">
                Dijkstra · O((V + E) log V)
              </span>
              <span className="font-mono-num text-xs text-[#94A6BC]">
                {s4Comparison.dj.metrics.edgesExamined} arêtes ·{" "}
                {s4Comparison.dj.metrics.relaxationsSucceeded} relaxations
              </span>
            </div>
            <GraphCanvas
              graph={s4Comparison.graph}
              event={s4Comparison.dj.events[s4Comparison.dj.events.length - 1]}
              sourceId={selectedScenario.sourceId}
              targetId={selectedScenario.targetId}
              heightClass="h-[340px]"
              compact
            />
          </div>
          <div className="rounded-xl border border-[#A78BFA]/40 bg-[#172438] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-bold text-[#A78BFA]">
                Bellman-Ford · O(V × E)
              </span>
              <span className="font-mono-num text-xs text-[#94A6BC]">
                {s4Comparison.bf.metrics.edgesExamined} arêtes ·{" "}
                {s4Comparison.bf.metrics.passesCompleted} passes
              </span>
            </div>
            <GraphCanvas
              graph={s4Comparison.graph}
              event={s4Comparison.bf.events[s4Comparison.bf.events.length - 1]}
              sourceId={selectedScenario.sourceId}
              targetId={selectedScenario.targetId}
              heightClass="h-[340px]"
              compact
            />
          </div>
          <div className="lg:col-span-2 flex items-center justify-between rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3 text-xs">
            <span>
              Distance optimale vers{" "}
              <strong className="font-mono-num text-[#27C98B]">
                {selectedScenario.targetId}
              </strong>{" "}
              : Dijkstra ={" "}
              <strong className="font-mono-num text-[#19C6D8]">
                {formatDistance(s4Comparison.dj.targetDistance)}
              </strong>{" "}
              | Bellman-Ford ={" "}
              <strong className="font-mono-num text-[#A78BFA]">
                {formatDistance(s4Comparison.bf.targetDistance)}
              </strong>
            </span>
            <Link
              href="/comparison"
              className="font-semibold text-[#19C6D8] hover:underline"
            >
              Ouvrir la comparaison complète →
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col gap-3">
            <GraphCanvas
              graph={activeGraph}
              event={currentEvent}
              sourceId={sourceId}
              targetId={targetId}
              heightClass="h-[420px]"
            />
            {result?.hasNegativeCycle && (
              <div className="flex items-center gap-2 rounded-xl border border-[#F05D68]/60 bg-[#F05D68]/15 px-4 py-2.5 text-xs text-[#F05D68]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <strong>Cycle négatif détecté :</strong> sommets affectés (
                <span className="font-mono-num">
                  {result.negativeCycleNodes.join(", ")}
                </span>
                ) marqués à -∞.
              </div>
            )}
            <EventLogPanel
              events={result?.events ?? []}
              currentStepIndex={currentStepIndex}
              onSelectStep={seekToStep}
              maxHeightClass="max-h-[170px]"
            />
          </div>

          <div className="flex flex-col gap-3">
            <DistanceTable
              graph={activeGraph}
              event={currentEvent}
              sourceId={sourceId}
            />
            {selectedScenario.algorithm === "dijkstra" && (
              <HeapVisualizerView
                heap={currentEvent?.heapSnapshot ?? []}
                heapEvent={currentEvent?.heapEvent}
                totalSwaps={currentEvent?.metricsSnapshot.heapSwaps ?? 0}
                compact
              />
            )}
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-3.5 text-xs">
              <div className="mb-2 font-semibold uppercase tracking-wider text-[#94A6BC]">
                Points clés pour le jury
              </div>
              <ul className="space-y-1.5 text-[#EDF3FA]/90">
                {selectedScenario.keyTalkingPoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#19C6D8]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

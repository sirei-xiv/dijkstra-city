"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  FastForward,
  GitCompare,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSimulation } from "@/store/simulationStore";
import { runBellmanFord, runDijkstra } from "@/engine";
import { hasNegativeWeights } from "@/engine/validation";
import { GraphCanvas } from "@/visualization/graph/GraphCanvas";
import { DistanceTable } from "@/components/algorithm/DistanceTable";
import { formatDistance } from "@/utils/format";

export default function ComparisonPage() {
  const { activeGraph, sourceId, targetId, selectGraph } = useSimulation();
  const [forceNegDijkstra, setForceNegDijkstra] = useState(true);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const graphHasNeg = hasNegativeWeights(activeGraph);

  const { dijkstraResult, bfResult } = useMemo(() => {
    try {
      const dj = runDijkstra(activeGraph, sourceId, {
        targetId,
        forceRunOnNegative: forceNegDijkstra,
      });
      const bf = runBellmanFord(activeGraph, sourceId, { targetId });
      return { dijkstraResult: dj, bfResult: bf };
    } catch {
      return { dijkstraResult: null, bfResult: null };
    }
  }, [activeGraph, sourceId, targetId, forceNegDijkstra]);

  const maxSteps = Math.max(
    dijkstraResult?.events.length ?? 0,
    bfResult?.events.length ?? 0
  );

  // Reset step when graph or source changes
  useEffect(() => {
    setStep(0);
    setPlaying(false);
  }, [activeGraph.id, sourceId, targetId, forceNegDijkstra]);

  // Synchronized playback without altering each algorithm's real event count
  useEffect(() => {
    if (!playing || maxSteps === 0) return;
    if (step >= maxSteps - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStep((s) => Math.min(s + 1, maxSteps - 1));
    }, 520);
    return () => window.clearTimeout(timer);
  }, [playing, step, maxSteps]);

  const djEvent = dijkstraResult
    ? dijkstraResult.events[
        Math.min(step, dijkstraResult.events.length - 1)
      ]
    : null;
  const bfEvent = bfResult
    ? bfResult.events[Math.min(step, bfResult.events.length - 1)]
    : null;

  const chartData = useMemo(() => {
    if (!dijkstraResult || !bfResult) return [];
    return [
      {
        metric: "Arêtes examinées",
        Dijkstra: dijkstraResult.metrics.edgesExamined,
        "Bellman-Ford": bfResult.metrics.edgesExamined,
      },
      {
        metric: "Relaxations réussies",
        Dijkstra: dijkstraResult.metrics.relaxationsSucceeded,
        "Bellman-Ford": bfResult.metrics.relaxationsSucceeded,
      },
      {
        metric: "Étapes enregistrées",
        Dijkstra: dijkstraResult.events.length,
        "Bellman-Ford": bfResult.events.length,
      },
    ];
  }, [dijkstraResult, bfResult]);

  return (
    <div className="flex flex-col gap-4">
      {/* Comparison Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#19C6D8]/35 bg-[#111C2E] text-[#19C6D8]">
            <GitCompare className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#EDF3FA]">
              Comparaison synchronisée — {activeGraph.name}
            </h2>
            <p className="text-xs text-[#94A6BC]">
              Même graphe, même source (<span className="font-mono-num text-[#478BFF]">{sourceId}</span>) · Chaque moteur conserve son vrai nombre d&apos;opérations.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectGraph("graph-a")}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              activeGraph.id === "graph-a"
                ? "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
            }`}
          >
            Graphe A
          </button>
          <button
            type="button"
            onClick={() => selectGraph("graph-b")}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              activeGraph.id === "graph-b"
                ? "border-[#A78BFA] bg-[#A78BFA]/15 text-[#A78BFA]"
                : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
            }`}
          >
            Graphe B (w&lt;0)
          </button>

          <div className="mx-1 h-5 w-px bg-[#293B51]" />

          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPlaying(false);
            }}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] p-1.5 text-[#EDF3FA] hover:border-[#19C6D8]"
            title="Redémarrer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] p-1.5 text-[#EDF3FA] hover:border-[#19C6D8]"
            title="Étape précédente"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (step >= maxSteps - 1) setStep(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3 py-1.5 text-xs font-semibold text-[#0B1120] hover:bg-[#38D6E6]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Lecture sync."}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(maxSteps - 1, s + 1));
            }}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] p-1.5 text-[#EDF3FA] hover:border-[#19C6D8]"
            title="Étape suivante"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep(Math.max(0, maxSteps - 1));
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#27C98B]/45 bg-[#27C98B]/15 px-2.5 py-1.5 text-xs font-semibold text-[#27C98B]"
          >
            <FastForward className="h-3.5 w-3.5" />
            Final
          </button>
        </div>
      </div>

      {/* Pedagogical Banner for Negative Weights (e.g. Graph B) */}
      {graphHasNeg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F05D68]/45 bg-[#F05D68]/10 px-4 py-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F05D68]" />
            <div>
              <div className="font-semibold text-[#F05D68]">
                Analyse pédagogique — Présence de poids négatifs ({activeGraph.name})
              </div>
              <p className="mt-0.5 leading-relaxed text-[#EDF3FA]/90">
                Dijkstra suppose que toute arête ajoutée augmente ou maintient la distance : dès qu&apos;un sommet est extrait du tas, sa distance est figée. Sur le Graphe B, le sommet <span className="font-mono-num font-bold">1</span> est figé à <span className="font-mono-num font-bold text-[#F05D68]">5</span> avant l&apos;exploration de l&apos;arc négatif <span className="font-mono-num">2 → 1 (-3)</span>. Bellman-Ford réévalue toutes les arêtes sur <span className="font-mono-num">|V|-1</span> passes et obtient la distance exacte <span className="font-mono-num font-bold text-[#27C98B]">4</span> (<span className="font-mono-num">0 → 2 → 1</span>).
              </p>
            </div>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-[#293B51] bg-[#172438] px-3 py-1.5 text-[#EDF3FA]">
            <input
              type="checkbox"
              checked={forceNegDijkstra}
              onChange={(e) => setForceNegDijkstra(e.target.checked)}
              className="accent-[#19C6D8]"
            />
            Forcer Dijkstra pour comparer l&apos;erreur
          </label>
        </div>
      )}

      {/* Dual Side-by-Side Columns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* LEFT: DIJKSTRA */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#19C6D8]/35 bg-[#172438]/60 p-3.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-[#19C6D8]">
                Dijkstra (Tas Binaire Minimum)
              </span>
              <div className="font-mono-num text-[11px] text-[#94A6BC]">
                Complexité théorique : O((V + E) log V) · Étape{" "}
                {Math.min(step + 1, dijkstraResult?.events.length ?? 0)} /{" "}
                {dijkstraResult?.events.length ?? 0}
              </div>
            </div>
            {dijkstraResult?.forcedOnNegative && (
              <span className="rounded-full border border-[#F05D68]/50 bg-[#F05D68]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F05D68]">
                Non garanti (w&lt;0)
              </span>
            )}
          </div>

          <GraphCanvas
            graph={activeGraph}
            event={djEvent}
            sourceId={sourceId}
            targetId={targetId}
            heightClass="h-[310px]"
            compact
          />

          <div className="rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-2 text-xs text-[#EDF3FA]">
            {djEvent?.message ?? "Prêt"}
          </div>

          <DistanceTable
            graph={activeGraph}
            event={djEvent}
            sourceId={sourceId}
            compact
          />
        </div>

        {/* RIGHT: BELLMAN-FORD */}
        <div className="flex flex-col gap-3 rounded-xl border border-[#A78BFA]/35 bg-[#172438]/60 p-3.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-[#A78BFA]">
                Bellman-Ford (|V| - 1 passes + vérif cycle)
              </span>
              <div className="font-mono-num text-[11px] text-[#94A6BC]">
                Complexité théorique : O(V × E) · Étape{" "}
                {Math.min(step + 1, bfResult?.events.length ?? 0)} /{" "}
                {bfResult?.events.length ?? 0}
              </div>
            </div>
            {bfResult?.hasNegativeCycle ? (
              <span className="rounded-full border border-[#F05D68]/50 bg-[#F05D68]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#F05D68]">
                Cycle négatif !
              </span>
            ) : (
              <span className="rounded-full border border-[#27C98B]/40 bg-[#27C98B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#27C98B]">
                Exact
              </span>
            )}
          </div>

          <GraphCanvas
            graph={activeGraph}
            event={bfEvent}
            sourceId={sourceId}
            targetId={targetId}
            heightClass="h-[310px]"
            compact
          />

          <div className="rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-2 text-xs text-[#EDF3FA]">
            {bfEvent?.message ?? "Prêt"}
          </div>

          <DistanceTable
            graph={activeGraph}
            event={bfEvent}
            sourceId={sourceId}
            compact
          />
        </div>
      </div>

      {/* Comparative Metrics Table + Recharts Bar Chart */}
      {dijkstraResult && bfResult && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.2fr_1fr]">
          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-[#293B51] bg-[#172438]">
            <div className="border-b border-[#293B51] px-4 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
                Tableau comparatif des métriques &amp; distances finales
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111C2E] text-[11px] uppercase text-[#94A6BC]">
                  <tr>
                    <th className="px-4 py-2.5">Indicateur</th>
                    <th className="px-4 py-2.5 text-[#19C6D8]">Dijkstra</th>
                    <th className="px-4 py-2.5 text-[#A78BFA]">Bellman-Ford</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#293B51]/60 font-mono-num">
                  <tr>
                    <td className="px-4 py-2 font-sans text-[#94A6BC]">
                      Complexité théorique
                    </td>
                    <td className="px-4 py-2 text-[#19C6D8]">O((V + E) log V)</td>
                    <td className="px-4 py-2 text-[#A78BFA]">O(V × E)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-sans text-[#94A6BC]">
                      Temps de calcul mesuré (JS)
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {dijkstraResult.metrics.executionTimeMs} ms
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {bfResult.metrics.executionTimeMs} ms
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-sans text-[#94A6BC]">
                      Arêtes examinées
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {dijkstraResult.metrics.edgesExamined}
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {bfResult.metrics.edgesExamined}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-sans text-[#94A6BC]">
                      Relaxations réussies
                    </td>
                    <td className="px-4 py-2 text-[#27C98B]">
                      {dijkstraResult.metrics.relaxationsSucceeded}
                    </td>
                    <td className="px-4 py-2 text-[#27C98B]">
                      {bfResult.metrics.relaxationsSucceeded}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2 font-sans text-[#94A6BC]">
                      Opérations tas / Passes
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {dijkstraResult.metrics.heapOperations} ops ({dijkstraResult.metrics.heapSwaps} échanges)
                    </td>
                    <td className="px-4 py-2 text-[#EDF3FA]">
                      {bfResult.metrics.passesCompleted} passe(s)
                    </td>
                  </tr>
                  {activeGraph.nodes.map((n) => {
                    const d1 = dijkstraResult.distances[n.id];
                    const d2 = bfResult.distances[n.id];
                    const mismatch = d1 !== d2;
                    return (
                      <tr
                        key={`cmp-${n.id}`}
                        className={mismatch ? "bg-[#F05D68]/10" : ""}
                      >
                        <td className="px-4 py-2 font-sans text-[#94A6BC]">
                          Distance vers{" "}
                          <strong className="font-mono-num text-[#EDF3FA]">
                            {n.id}
                          </strong>
                          {mismatch && (
                            <span className="ml-2 rounded bg-[#F05D68]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#F05D68]">
                              Divergence !
                            </span>
                          )}
                        </td>
                        <td
                          className={`px-4 py-2 font-bold ${
                            mismatch ? "text-[#F05D68]" : "text-[#EDF3FA]"
                          }`}
                        >
                          {formatDistance(d1)}
                        </td>
                        <td
                          className={`px-4 py-2 font-bold ${
                            mismatch ? "text-[#27C98B]" : "text-[#EDF3FA]"
                          }`}
                        >
                          {formatDistance(d2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Chart */}
          <div className="flex flex-col rounded-xl border border-[#293B51] bg-[#172438] p-4">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
              Volume d&apos;opérations comparé
            </h3>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#293B51" />
                  <XAxis dataKey="metric" stroke="#94A6BC" fontSize={11} />
                  <YAxis stroke="#94A6BC" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111C2E",
                      borderColor: "#293B51",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#EDF3FA",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="Dijkstra" fill="#19C6D8" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="Bellman-Ford"
                    fill="#A78BFA"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useMemo } from "react";
import { BarChart3, Download, Play } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSimulation } from "@/store/simulationStore";
import { formatDistance } from "@/utils/format";

export default function AnalyticsPage() {
  const { activeGraph, algorithm, result, execute, pushNotification } =
    useSimulation();

  const heapSeries = useMemo(() => {
    if (!result) return [];
    return result.events.map((evt) => ({
      step: `#${evt.step}`,
      heapSize: evt.metricsSnapshot.heapSize,
      relaxations: evt.metricsSnapshot.relaxationsSucceeded,
      examined: evt.metricsSnapshot.edgesExamined,
    }));
  }, [result]);

  const distanceSeries = useMemo(() => {
    if (!result) return [];
    return activeGraph.nodes.map((n) => {
      const d = result.distances[n.id];
      return {
        node: n.id,
        distance: Number.isFinite(d) ? d : 0,
        raw: formatDistance(d),
      };
    });
  }, [result, activeGraph.nodes]);

  const handleExportReport = () => {
    if (!result) return;
    const report = {
      generatedAt: new Date().toISOString(),
      project: "Dijkstra City — Master 1 SI UADB",
      graph: {
        id: activeGraph.id,
        name: activeGraph.name,
        nodeCount: activeGraph.nodes.length,
        edgeCount: activeGraph.edges.length,
        directed: activeGraph.directed,
      },
      execution: {
        algorithm: result.algorithm,
        sourceId: result.sourceId,
        targetId: result.targetId,
        status: result.status,
        hasNegativeCycle: result.hasNegativeCycle,
        targetPath: result.targetPath,
        targetDistance: result.targetDistance,
        distances: result.distances,
        predecessors: result.predecessors,
        metrics: result.metrics,
      },
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-${result.algorithm}-${activeGraph.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification("success", "Rapport d'exécution exporté en JSON.");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-[#19C6D8]" />
          <div>
            <h2 className="text-sm font-semibold text-[#EDF3FA]">
              Analytics Center — Indicateurs réels d&apos;exécution
            </h2>
            <p className="text-xs text-[#94A6BC]">
              Distinction stricte entre durée mesurée (ms) et complexité asymptotique théorique.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => execute({ jumpToEnd: true })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3 py-1.5 text-xs font-semibold text-[#0B1120]"
          >
            <Play className="h-3.5 w-3.5" />
            Calculer sur {activeGraph.name}
          </button>
          <button
            type="button"
            disabled={!result}
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 text-xs font-medium text-[#EDF3FA] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Exporter rapport
          </button>
        </div>
      </div>

      {!result ? (
        <div className="rounded-xl border border-dashed border-[#293B51] bg-[#172438] p-10 text-center text-xs text-[#94A6BC]">
          Aucune donnée d&apos;exécution active. Cliquez sur <strong>Calculer</strong> pour générer les courbes et métriques réelles.
        </div>
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              {
                label: "Distance finale",
                val: formatDistance(result.targetDistance),
                color: "#27C98B",
              },
              {
                label: "Sommets traités",
                val: `${result.metrics.nodesProcessed}/${result.metrics.nodeCount}`,
                color: "#EDF3FA",
              },
              {
                label: "Arêtes examinées",
                val: String(result.metrics.edgesExamined),
                color: "#F2B84B",
              },
              {
                label: "Relaxations réussies",
                val: String(result.metrics.relaxationsSucceeded),
                color: "#19C6D8",
              },
              {
                label: "Temps mesuré",
                val: `${result.metrics.executionTimeMs} ms`,
                color: "#EDF3FA",
              },
              {
                label: "Complexité théorique",
                val: result.metrics.theoreticalComplexity,
                color: algorithm === "dijkstra" ? "#19C6D8" : "#A78BFA",
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border border-[#293B51] bg-[#172438] p-3.5"
              >
                <div className="text-[11px] text-[#94A6BC]">{kpi.label}</div>
                <div
                  className="mt-1 font-mono-num text-lg font-bold"
                  style={{ color: kpi.color }}
                >
                  {kpi.val}
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
                {result.algorithm === "dijkstra"
                  ? "Évolution de la taille du tas & des relaxations"
                  : "Progression des relaxations au fil des étapes"}
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={heapSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#293B51" />
                    <XAxis dataKey="step" stroke="#94A6BC" fontSize={10} />
                    <YAxis stroke="#94A6BC" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111C2E",
                        borderColor: "#293B51",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    {result.algorithm === "dijkstra" && (
                      <Area
                        type="stepAfter"
                        dataKey="heapSize"
                        name="Taille du tas"
                        stroke="#19C6D8"
                        fill="#19C6D8"
                        fillOpacity={0.2}
                      />
                    )}
                    <Area
                      type="monotone"
                      dataKey="relaxations"
                      name="Relaxations cumulées"
                      stroke="#27C98B"
                      fill="#27C98B"
                      fillOpacity={0.18}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
                Distances finales par sommet depuis &quot;{result.sourceId}&quot;
              </h3>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distanceSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#293B51" />
                    <XAxis dataKey="node" stroke="#94A6BC" fontSize={11} />
                    <YAxis stroke="#94A6BC" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111C2E",
                        borderColor: "#293B51",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="distance"
                      name="Distance optimale"
                      fill={result.algorithm === "dijkstra" ? "#19C6D8" : "#A78BFA"}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Cpu,
  GitCompare,
  Layers,
  Map as MapIcon,
  Network,
  Play,
  Presentation,
  Sparkles,
} from "lucide-react";
import { useSimulation } from "@/store/simulationStore";
import { DEFENSE_SCENARIOS } from "@/data/scenarios/scenarios";
import { formatDistance } from "@/utils/format";

export default function DashboardPage() {
  const router = useRouter();
  const { graphs, activeGraph, history, selectGraph, execute } = useSimulation();
  const lastRun = history[0] ?? null;

  const quickModules = [
    {
      title: "Algorithm Studio",
      description:
        "Exécutez Dijkstra ou Bellman-Ford étape par étape avec tableau des distances et journal pédagogique.",
      href: "/algorithm-studio",
      icon: Cpu,
      accent: "#19C6D8",
    },
    {
      title: "Heap Visualizer",
      description:
        "Inspectez en direct notre tas binaire minimum manuel (arbre + tableau + Avant/Après).",
      href: "/heap-visualizer",
      icon: Layers,
      accent: "#478BFF",
    },
    {
      title: "Comparaison",
      description:
        "Comparez Dijkstra et Bellman-Ford côte à côte sur Graphe A et Graphe B.",
      href: "/comparison",
      icon: GitCompare,
      accent: "#A78BFA",
    },
    {
      title: "Mode Soutenance",
      description:
        "Lancez les 5 scénarios de démonstration (S1–S5) avec Mode Jury et Mode Défi.",
      href: "/scenarios",
      icon: Presentation,
      accent: "#27C98B",
    },
    {
      title: "Graph Studio",
      description:
        "Créez, déplacez, reliez des sommets, éditez des poids négatifs et importez/exportez en JSON.",
      href: "/graph-laboratory",
      icon: Network,
      accent: "#F2B84B",
    },
    {
      title: "City Explorer (Dakar)",
      description:
        "Visualisez le graphe sur Dakar (MapLibre + repli hors-ligne) et suivez le taxi sur le chemin optimal.",
      href: "/city-explorer",
      icon: MapIcon,
      accent: "#19C6D8",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Banner */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#293B51] bg-gradient-to-r from-[#172438] via-[#142034] to-[#111C2E] p-5">
        <div className="max-w-2xl space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#19C6D8]/35 bg-[#19C6D8]/10 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#19C6D8]">
            <Sparkles className="h-3 w-3" />
            ALGORITHMIC CONTROL CENTER · MASTER 1 SI — UADB
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#EDF3FA]">
            Dijkstra City — Visualisation Algorithmique &amp; Mobilité Urbaine
          </h2>
          <p className="text-sm text-[#94A6BC]">
            Laboratoire interactif combinant un moteur pur TypeScript (tas binaire minimum manuel, Dijkstra, Bellman-Ford), des traces pédagogiques déterministes et une simulation cartographique sur Dakar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              execute({ graphId: "graph-a", algorithm: "dijkstra", autoPlay: true });
              router.push("/algorithm-studio");
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#19C6D8] px-4 py-2.5 text-xs font-semibold text-[#0B1120] transition hover:bg-[#38D6E6]"
          >
            <Play className="h-4 w-4" />
            Lancer Dijkstra (Graphe A)
          </button>
          <Link
            href="/scenarios"
            className="inline-flex items-center gap-2 rounded-lg border border-[#293B51] bg-[#111C2E] px-4 py-2.5 text-xs font-semibold text-[#EDF3FA] transition hover:border-[#19C6D8]/60"
          >
            <Presentation className="h-4 w-4 text-[#19C6D8]" />
            Ouvrir Mode Soutenance
          </Link>
        </div>
      </section>

      {/* Real KPI Cards (never fictional data) */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
          <div className="text-xs text-[#94A6BC]">Graphes disponibles</div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#EDF3FA]">
            {graphs.length}
          </div>
          <div className="mt-1 text-[11px] text-[#94A6BC]">
            Actif : {activeGraph.nodes.length} sommets · {activeGraph.edges.length} arêtes
          </div>
        </div>

        <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
          <div className="text-xs text-[#94A6BC]">Scénarios de soutenance</div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#19C6D8]">
            {DEFENSE_SCENARIOS.length}
          </div>
          <div className="mt-1 text-[11px] text-[#94A6BC]">
            S1 à S5 prêts hors-ligne
          </div>
        </div>

        <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
          <div className="text-xs text-[#94A6BC]">Algorithmes moteurs</div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#A78BFA]">
            2
          </div>
          <div className="mt-1 text-[11px] text-[#94A6BC]">
            Dijkstra (MinHeap) · Bellman-Ford
          </div>
        </div>

        <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
          <div className="text-xs text-[#94A6BC]">Simulations exécutées</div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-[#27C98B]">
            {history.length}
          </div>
          <div className="mt-1 text-[11px] text-[#94A6BC]">
            {lastRun
              ? `Dernière : ${lastRun.executionTimeMs} ms`
              : "Session en cours"}
          </div>
        </div>
      </section>

      {/* Last Execution Summary (honest empty state if none yet) */}
      <section className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#19C6D8]" />
            <h3 className="text-sm font-semibold text-[#EDF3FA]">
              Résumé de la dernière simulation
            </h3>
          </div>
          {lastRun && (
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#19C6D8] hover:underline"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics détaillés
            </Link>
          )}
        </div>

        {!lastRun ? (
          <div className="rounded-lg border border-dashed border-[#293B51] bg-[#111C2E] px-4 py-6 text-center text-xs text-[#94A6BC]">
            Aucune exécution pour le moment. Choisissez un graphe ci-dessous ou lancez un scénario pour commencer.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#293B51] bg-[#111C2E] p-3.5 text-xs md:grid-cols-5">
            <div>
              <div className="text-[11px] text-[#94A6BC]">Graphe &amp; Heure</div>
              <div className="mt-0.5 font-semibold text-[#EDF3FA]">
                {lastRun.graphName}
              </div>
              <div className="font-mono-num text-[11px] text-[#94A6BC]">
                {lastRun.timestamp}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#94A6BC]">Algorithme</div>
              <div
                className={`mt-0.5 font-semibold ${
                  lastRun.algorithm === "dijkstra"
                    ? "text-[#19C6D8]"
                    : "text-[#A78BFA]"
                }`}
              >
                {lastRun.algorithm === "dijkstra" ? "Dijkstra" : "Bellman-Ford"}
              </div>
              <div className="font-mono-num text-[11px] text-[#94A6BC]">
                {lastRun.theoreticalComplexity}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#94A6BC]">Chemin &amp; Distance</div>
              <div className="mt-0.5 font-mono-num font-bold text-[#27C98B]">
                {lastRun.targetPath
                  ? `${lastRun.targetPath.join(" → ")} (${formatDistance(lastRun.targetDistance)})`
                  : lastRun.status === "negative_cycle"
                    ? "Cycle négatif (-∞)"
                    : "Aucun chemin"}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#94A6BC]">Opérations</div>
              <div className="mt-0.5 font-mono-num text-[#EDF3FA]">
                {lastRun.nodesProcessed} sommets · {lastRun.relaxationsSucceeded} relax.
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#94A6BC]">Temps mesuré</div>
              <div className="mt-0.5 font-mono-num font-bold text-[#EDF3FA]">
                {lastRun.executionTimeMs} ms
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Quick Access Modules */}
      <section>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
          Accès rapides aux modules
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="group flex flex-col justify-between rounded-xl border border-[#293B51] bg-[#172438] p-4 transition hover:border-[#19C6D8]/55"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[#111C2E]"
                    style={{
                      borderColor: `${mod.accent}55`,
                      color: mod.accent,
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#EDF3FA] group-hover:text-[#19C6D8]">
                      {mod.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#94A6BC]">
                      {mod.description}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-end gap-1 text-xs font-medium text-[#19C6D8]">
                  Ouvrir <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Reference Graphs Table */}
      <section className="overflow-hidden rounded-xl border border-[#293B51] bg-[#172438]">
        <div className="flex items-center justify-between border-b border-[#293B51] px-4 py-3">
          <h3 className="text-sm font-semibold text-[#EDF3FA]">
            Jeux de données &amp; Graphes de référence validés
          </h3>
          <Link
            href="/graph-laboratory"
            className="text-xs font-medium text-[#19C6D8] hover:underline"
          >
            Créer ou importer un graphe →
          </Link>
        </div>
        <div className="divide-y divide-[#293B51]/60">
          {graphs.map((g) => (
            <div
              key={g.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs hover:bg-[#111C2E]/60"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#EDF3FA]">{g.name}</span>
                  <span className="rounded bg-[#111C2E] px-2 py-0.5 font-mono-num text-[10px] text-[#94A6BC]">
                    |V|={g.nodes.length} · |E|={g.edges.length} ·{" "}
                    {g.directed ? "Orienté" : "Non orienté"}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[#94A6BC]">{g.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    selectGraph(g.id);
                    router.push("/algorithm-studio");
                  }}
                  className="rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-1.5 font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
                >
                  Ouvrir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const algo =
                      g.id === "graph-b" || g.id === "graph-c"
                        ? "bellman-ford"
                        : "dijkstra";
                    execute({ graphId: g.id, algorithm: algo, autoPlay: true });
                    router.push(
                      g.id === "graph-d" ? "/city-explorer" : "/algorithm-studio"
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#19C6D8]/15 px-3 py-1.5 font-semibold text-[#19C6D8] hover:bg-[#19C6D8]/25"
                >
                  <Play className="h-3 w-3" />
                  Simuler
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

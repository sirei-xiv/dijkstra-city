"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitCompare,
  Info,
  Layers,
  LayoutDashboard,
  Map as MapIcon,
  Network,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  SkipBack,
  SkipForward,
  FastForward,
  X,
  XCircle,
} from "lucide-react";
import {
  useSimulation,
  type PlaybackSpeed,
  type PlaybackStatus,
} from "@/store/simulationStore";
import { hasNegativeWeights } from "@/engine/validation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Vue d'ensemble", icon: LayoutDashboard },
  { href: "/algorithm-studio", label: "Algorithm Studio", icon: Cpu },
  { href: "/heap-visualizer", label: "Heap Visualizer", icon: Layers },
  { href: "/comparison", label: "Comparaison", icon: GitCompare },
  { href: "/scenarios", label: "Mode Soutenance", icon: Presentation },
  { href: "/graph-laboratory", label: "Graph Studio", icon: Network },
  { href: "/city-explorer", label: "City Explorer", icon: MapIcon },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Tableau de bord",
    subtitle: "Centre de contrôle algorithmique — UADB M1 SI",
  },
  "/algorithm-studio": {
    title: "Algorithm Studio",
    subtitle: "Exécution pas à pas, relaxations et trace pédagogique",
  },
  "/heap-visualizer": {
    title: "Heap Visualizer",
    subtitle: "Tas binaire minimum manuel synchronisé avec Dijkstra",
  },
  "/comparison": {
    title: "Comparaison Dijkstra / Bellman-Ford",
    subtitle: "Exécution parallèle sur le même graphe",
  },
  "/scenarios": {
    title: "Mode Soutenance",
    subtitle: "Démonstration interactive en direct — Scénarios S1 à S5",
  },
  "/graph-laboratory": {
    title: "Graph Studio",
    subtitle: "Éditeur interactif, validation et import/export JSON",
  },
  "/city-explorer": {
    title: "City Explorer — Dakar",
    subtitle: "Cartographie urbaine et simulation du taxi sur le chemin optimal",
  },
  "/analytics": {
    title: "Analytics Center",
    subtitle: "Indicateurs KPI, courbes de tas et complexité théorique",
  },
};

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4];

function StatusBadge({ status }: { status: PlaybackStatus }) {
  const styles: Record<
    PlaybackStatus,
    { label: string; dot: string; cls: string }
  > = {
    ready: {
      label: "Prêt",
      dot: "bg-[#94A6BC]",
      cls: "border-[#293B51] bg-[#172438] text-[#EDF3FA]",
    },
    running: {
      label: "En cours",
      dot: "bg-[#19C6D8] animate-pulse",
      cls: "border-[#19C6D8]/40 bg-[#19C6D8]/10 text-[#19C6D8]",
    },
    paused: {
      label: "En pause",
      dot: "bg-[#F2B84B]",
      cls: "border-[#F2B84B]/40 bg-[#F2B84B]/10 text-[#F2B84B]",
    },
    completed: {
      label: "Terminé",
      dot: "bg-[#27C98B]",
      cls: "border-[#27C98B]/40 bg-[#27C98B]/10 text-[#27C98B]",
    },
    warning: {
      label: "Alerte",
      dot: "bg-[#F05D68]",
      cls: "border-[#F05D68]/40 bg-[#F05D68]/10 text-[#F05D68]",
    },
  };

  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${s.cls}`}
    >
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const {
    graphs,
    activeGraph,
    algorithm,
    result,
    currentStepIndex,
    currentEvent,
    playbackStatus,
    speed,
    notifications,
    selectGraph,
    setAlgorithm,
    togglePlay,
    nextStep,
    prevStep,
    restart,
    seekToStep,
    jumpToEnd,
    setSpeed,
    dismissNotification,
  } = useSimulation();

  const meta = PAGE_TITLES[pathname] ?? {
    title: "Dijkstra City",
    subtitle: "Laboratoire algorithmique urbain",
  };

  const totalSteps = result?.events.length ?? 0;
  const graphHasNeg = hasNegativeWeights(activeGraph);
  const showPlaybackBar = pathname !== "/graph-laboratory";

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0B1120] text-[#EDF3FA]">
      {/* Persistent Sidebar */}
      <aside
        className={`flex shrink-0 flex-col border-r border-[#293B51] bg-[#111C2E] transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-[236px]"
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b border-[#293B51] px-4">
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#19C6D8]/40 bg-[#172438] text-[#19C6D8] shadow-[0_0_16px_rgba(25,198,216,0.18)]">
              <Activity className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-wide text-[#EDF3FA]">
                  DIJKSTRA CITY
                </div>
                <div className="truncate text-[11px] text-[#94A6BC]">
                  M1 SI · UADB Dakar
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1 text-[#94A6BC] hover:bg-[#172438] hover:text-[#EDF3FA]"
            title={collapsed ? "Déplier le menu" : "Réduire le menu"}
            aria-label={collapsed ? "Déplier le menu" : "Réduire le menu"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href === "/dashboard" && pathname === "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "border border-[#19C6D8]/35 bg-[#19C6D8]/12 text-[#19C6D8]"
                    : "border border-transparent text-[#94A6BC] hover:bg-[#172438] hover:text-[#EDF3FA]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-[#19C6D8]"
                      : "text-[#94A6BC] group-hover:text-[#EDF3FA]"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Engine Status */}
        {!collapsed && (
          <div className="border-t border-[#293B51] p-3">
            <div className="rounded-lg border border-[#293B51] bg-[#172438] p-2.5 text-xs">
              <div className="flex items-center justify-between text-[#94A6BC]">
                <span>Moteur pur TS</span>
                <span className="flex items-center gap-1 text-[#27C98B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#27C98B]" />
                  Actif
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono-num text-[11px] text-[#EDF3FA]">
                <span>|V| = {activeGraph.nodes.length}</span>
                <span>|E| = {activeGraph.edges.length}</span>
                <span>{activeGraph.directed ? "Orienté" : "Non-ori."}</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Global Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#293B51] bg-[#111C2E]/95 px-5">
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-[#EDF3FA]">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-[#94A6BC] md:block">
              {meta.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Active Graph Selector */}
            <div className="flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#172438] px-2.5 py-1.5">
              <Network className="h-3.5 w-3.5 text-[#19C6D8]" />
              <select
                aria-label="Graphe actif"
                value={activeGraph.id}
                onChange={(e) => selectGraph(e.target.value)}
                className="max-w-[200px] bg-transparent text-xs font-medium text-[#EDF3FA] outline-none"
              >
                {graphs.map((g) => (
                  <option
                    key={g.id}
                    value={g.id}
                    className="bg-[#172438] text-[#EDF3FA]"
                  >
                    {g.name}
                  </option>
                ))}
              </select>
              {graphHasNeg && (
                <span
                  title="Ce graphe contient des poids négatifs"
                  className="rounded bg-[#F05D68]/20 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#F05D68]"
                >
                  w&lt;0
                </span>
              )}
            </div>

            {/* Algorithm Switcher */}
            <div className="flex rounded-lg border border-[#293B51] bg-[#0B1120] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setAlgorithm("dijkstra")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  algorithm === "dijkstra"
                    ? "bg-[#19C6D8]/20 text-[#19C6D8]"
                    : "text-[#94A6BC] hover:text-[#EDF3FA]"
                }`}
              >
                Dijkstra
              </button>
              <button
                type="button"
                onClick={() => setAlgorithm("bellman-ford")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  algorithm === "bellman-ford"
                    ? "bg-[#A78BFA]/20 text-[#A78BFA]"
                    : "text-[#94A6BC] hover:text-[#EDF3FA]"
                }`}
              >
                Bellman-Ford
              </button>
            </div>

            <StatusBadge status={playbackStatus} />

            {/* Quick Mode Soutenance Button */}
            <Link
              href="/scenarios"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#19C6D8]/40 bg-[#19C6D8]/15 px-3 py-1.5 text-xs font-semibold text-[#19C6D8] transition hover:bg-[#19C6D8]/25"
            >
              <Presentation className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Mode Soutenance</span>
            </Link>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="relative flex-1 overflow-y-auto bg-[#0B1120] p-4 lg:p-5">
          {children}

          {/* Sober Toast Notifications */}
          {notifications.length > 0 && (
            <div className="pointer-events-none fixed right-5 top-20 z-50 flex w-80 flex-col gap-2">
              {notifications.map((n) => {
                const iconMap = {
                  success: <CheckCircle2 className="h-4 w-4 text-[#27C98B]" />,
                  info: <Info className="h-4 w-4 text-[#19C6D8]" />,
                  warning: <AlertTriangle className="h-4 w-4 text-[#F2B84B]" />,
                  error: <XCircle className="h-4 w-4 text-[#F05D68]" />,
                };
                const borderMap = {
                  success: "border-[#27C98B]/40",
                  info: "border-[#19C6D8]/40",
                  warning: "border-[#F2B84B]/40",
                  error: "border-[#F05D68]/40",
                };
                return (
                  <div
                    key={n.id}
                    className={`pointer-events-auto flex items-start gap-2.5 rounded-lg border ${borderMap[n.type]} bg-[#172438]/95 px-3.5 py-2.5 text-xs text-[#EDF3FA] shadow-xl backdrop-blur`}
                  >
                    <div className="mt-0.5 shrink-0">{iconMap[n.type]}</div>
                    <p className="flex-1 leading-relaxed">{n.message}</p>
                    <button
                      type="button"
                      onClick={() => dismissNotification(n.id)}
                      className="text-[#94A6BC] hover:text-[#EDF3FA]"
                      aria-label="Fermer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        {/* Global Bottom Playback Control Bar */}
        {showPlaybackBar && (
          <footer className="shrink-0 border-t border-[#293B51] bg-[#111C2E] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-3">
              {/* Transport Buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={restart}
                  disabled={!result}
                  title="Retour au début"
                  aria-label="Retour au début"
                  className="rounded-lg border border-[#293B51] bg-[#172438] p-2 text-[#EDF3FA] transition hover:border-[#19C6D8]/50 hover:text-[#19C6D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={!result || currentStepIndex <= 0}
                  title="Étape précédente"
                  aria-label="Étape précédente"
                  className="rounded-lg border border-[#293B51] bg-[#172438] p-2 text-[#EDF3FA] transition hover:border-[#19C6D8]/50 hover:text-[#19C6D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  title={playbackStatus === "running" ? "Pause" : "Lecture"}
                  aria-label={playbackStatus === "running" ? "Pause" : "Lecture"}
                  className="flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3.5 py-2 text-xs font-semibold text-[#0B1120] transition hover:bg-[#38D6E6]"
                >
                  {playbackStatus === "running" ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Lecture
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={result ? currentStepIndex >= totalSteps - 1 : false}
                  title="Étape suivante"
                  aria-label="Étape suivante"
                  className="rounded-lg border border-[#293B51] bg-[#172438] p-2 text-[#EDF3FA] transition hover:border-[#19C6D8]/50 hover:text-[#19C6D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={jumpToEnd}
                  title="Aller au résultat final"
                  aria-label="Aller au résultat final"
                  className="rounded-lg border border-[#293B51] bg-[#172438] p-2 text-[#EDF3FA] transition hover:border-[#27C98B]/50 hover:text-[#27C98B]"
                >
                  <FastForward className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Timeline Slider */}
              <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="truncate text-[#94A6BC]">
                    {currentEvent
                      ? currentEvent.message
                      : "Prêt — cliquez sur Lecture ou Lancer l'exécution pour démarrer."}
                  </span>
                  <span className="ml-3 shrink-0 font-mono-num text-[#EDF3FA]">
                    {totalSteps > 0
                      ? `Étape ${currentStepIndex + 1} / ${totalSteps}`
                      : "Étape 0 / 0"}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Chronologie des étapes"
                  min={0}
                  max={Math.max(0, totalSteps - 1)}
                  value={Math.min(currentStepIndex, Math.max(0, totalSteps - 1))}
                  disabled={totalSteps <= 1}
                  onChange={(e) => seekToStep(Number(e.target.value))}
                  className="timeline-slider w-full"
                />
              </div>

              {/* Speed Controls */}
              <div className="flex items-center gap-1 rounded-lg border border-[#293B51] bg-[#0B1120] p-0.5">
                {SPEEDS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`rounded-md px-2 py-1 font-mono-num text-[11px] font-medium transition ${
                      speed === s
                        ? "bg-[#172438] text-[#19C6D8]"
                        : "text-[#94A6BC] hover:text-[#EDF3FA]"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  CirclePlus,
  Download,
  GitBranch,
  MousePointer2,
  Play,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";
import { useSimulation } from "@/store/simulationStore";
import { GraphCanvas } from "@/visualization/graph/GraphCanvas";
import { validateGraph } from "@/engine/validation";
import type { Graph, GraphEdge, GraphNode } from "@/engine/types";

type EditorTool = "select" | "add-node" | "add-edge" | "delete";

export default function GraphLaboratoryPage() {
  const router = useRouter();
  const {
    graphs,
    activeGraph,
    algorithm,
    selectGraph,
    updateGraph,
    saveGraph,
    resetReferenceGraph,
    pushNotification,
  } = useSimulation();

  const [tool, setTool] = useState<EditorTool>("select");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [pendingEdgeSource, setPendingEdgeSource] = useState<string | null>(null);
  const [defaultEdgeWeight, setDefaultEdgeWeight] = useState<number>(3);
  const [undoStack, setUndoStack] = useState<Graph[]>([]);
  const [redoStack, setRedoStack] = useState<Graph[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const commitGraph = (next: Graph) => {
    setUndoStack((prev) => [...prev.slice(-19), activeGraph]);
    setRedoStack([]);
    updateGraph(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, activeGraph]);
    setUndoStack((u) => u.slice(0, -1));
    updateGraph(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, activeGraph]);
    setRedoStack((r) => r.slice(0, -1));
    updateGraph(next);
  };

  const validation = useMemo(
    () =>
      validateGraph(
        activeGraph,
        algorithm,
        activeGraph.defaultSource,
        activeGraph.defaultTarget
      ),
    [activeGraph, algorithm]
  );

  const selectedNode = useMemo(
    () => activeGraph.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [activeGraph.nodes, selectedNodeId]
  );
  const selectedEdge = useMemo(
    () => activeGraph.edges.find((e) => e.id === selectedEdgeId) ?? null,
    [activeGraph.edges, selectedEdgeId]
  );

  const handleCanvasClick = ({ x, y }: { x: number; y: number }) => {
    if (tool !== "add-node") {
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setPendingEdgeSource(null);
      return;
    }

    const existingIds = new Set(activeGraph.nodes.map((n) => n.id));
    let idx = activeGraph.nodes.length + 1;
    let newId = `N${idx}`;
    while (existingIds.has(newId)) {
      idx++;
      newId = `N${idx}`;
    }

    const newNode: GraphNode = {
      id: newId,
      label: newId,
      x,
      y,
      geo: {
        lat: 14.69 + (Math.random() - 0.5) * 0.04,
        lng: -17.46 + (Math.random() - 0.5) * 0.04,
      },
    };
    commitGraph({
      ...activeGraph,
      defaultSource: activeGraph.defaultSource || newId,
      nodes: [...activeGraph.nodes, newNode],
    });
    setSelectedNodeId(newId);
    setSelectedEdgeId(null);
  };

  const handleNodeClick = (node: GraphNode) => {
    if (tool === "delete") {
      if (activeGraph.nodes.length <= 1) {
        pushNotification("warning", "Un graphe doit conserver au moins un sommet.");
        return;
      }
      const nextNodes = activeGraph.nodes.filter((n) => n.id !== node.id);
      const nextEdges = activeGraph.edges.filter(
        (e) => e.source !== node.id && e.target !== node.id
      );
      commitGraph({
        ...activeGraph,
        defaultSource:
          activeGraph.defaultSource === node.id
            ? nextNodes[0].id
            : activeGraph.defaultSource,
        nodes: nextNodes,
        edges: nextEdges,
      });
      setSelectedNodeId(null);
      return;
    }

    if (tool === "add-edge") {
      if (!pendingEdgeSource) {
        setPendingEdgeSource(node.id);
        return;
      }
      if (pendingEdgeSource === node.id) {
        setPendingEdgeSource(null);
        return;
      }
      const newEdge: GraphEdge = {
        id: `e-${pendingEdgeSource}-${node.id}-${Date.now().toString(36)}`,
        source: pendingEdgeSource,
        target: node.id,
        weight: defaultEdgeWeight,
        directed: activeGraph.directed,
      };
      commitGraph({
        ...activeGraph,
        edges: [...activeGraph.edges, newEdge],
      });
      setPendingEdgeSource(null);
      setSelectedEdgeId(newEdge.id);
      setSelectedNodeId(null);
      return;
    }

    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  };

  const handleEdgeClick = (edge: GraphEdge) => {
    if (tool === "delete") {
      commitGraph({
        ...activeGraph,
        edges: activeGraph.edges.filter((e) => e.id !== edge.id),
      });
      setSelectedEdgeId(null);
      return;
    }
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  };

  const handleNodeDrag = (nodeId: string, x: number, y: number) => {
    updateGraph({
      ...activeGraph,
      nodes: activeGraph.nodes.map((n) => (n.id === nodeId ? { ...n, x, y } : n)),
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeGraph, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeGraph.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushNotification("success", `Graphe exporté (${activeGraph.id}.json).`);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Graph;
        if (
          !parsed ||
          !Array.isArray(parsed.nodes) ||
          !Array.isArray(parsed.edges) ||
          parsed.nodes.length === 0
        ) {
          throw new Error("Structure JSON invalide : tableaux nodes[] et edges[] requis.");
        }
        const imported: Graph = {
          id: `custom-${Date.now().toString(36)}`,
          name: parsed.name || file.name.replace(/\.json$/i, ""),
          description: parsed.description || "Graphe importé depuis JSON.",
          directed: Boolean(parsed.directed ?? true),
          defaultSource: parsed.defaultSource || parsed.nodes[0].id,
          defaultTarget: parsed.defaultTarget,
          category: "custom",
          nodes: parsed.nodes.map((n, idx) => ({
            id: String(n.id),
            label: String(n.label ?? n.id),
            x: Number.isFinite(Number(n.x)) ? Number(n.x) : 120 + idx * 90,
            y: Number.isFinite(Number(n.y)) ? Number(n.y) : 200,
            geo: n.geo,
            district: n.district,
          })),
          edges: parsed.edges.map((ed, idx) => ({
            id: String(ed.id ?? `imp-e-${idx}`),
            source: String(ed.source),
            target: String(ed.target),
            weight: Number(ed.weight),
            directed: ed.directed,
            roadName: ed.roadName,
          })),
        };
        const check = validateGraph(imported, "bellman-ford", imported.defaultSource);
        if (!check.valid) {
          throw new Error(check.errors.map((err) => err.message).join(" "));
        }
        saveGraph(imported);
      } catch (err) {
        pushNotification(
          "error",
          err instanceof Error ? err.message : "Échec de l'importation JSON."
        );
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleCreateCustomGraph = () => {
    const newGraph: Graph = {
      id: `custom-${Date.now().toString(36)}`,
      name: `Graphe personnalisé #${graphs.filter((g) => g.category === "custom").length + 1}`,
      description: "Graphe créé dans Graph Studio.",
      directed: true,
      defaultSource: "A",
      defaultTarget: "C",
      category: "custom",
      nodes: [
        { id: "A", label: "A", x: 180, y: 220 },
        { id: "B", label: "B", x: 420, y: 120 },
        { id: "C", label: "C", x: 660, y: 220 },
      ],
      edges: [
        { id: "c-ab", source: "A", target: "B", weight: 4, directed: true },
        { id: "c-bc", source: "B", target: "C", weight: 3, directed: true },
      ],
    };
    saveGraph(newGraph);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["select", "Sélectionner / Déplacer", MousePointer2],
              ["add-node", "Ajouter sommet", CirclePlus],
              ["add-edge", "Ajouter arête", GitBranch],
              ["delete", "Supprimer", Trash2],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTool(id);
                setPendingEdgeSource(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                tool === id
                  ? id === "delete"
                    ? "border-[#F05D68] bg-[#F05D68]/20 text-[#F05D68]"
                    : "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                  : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}

          {tool === "add-edge" && (
            <label className="ml-2 flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1 text-xs text-[#94A6BC]">
              <span>Poids par défaut</span>
              <input
                type="number"
                value={defaultEdgeWeight}
                onChange={(e) => setDefaultEdgeWeight(Number(e.target.value))}
                className="w-14 rounded bg-[#0B1120] px-1.5 py-0.5 text-right font-mono-num text-[#19C6D8] outline-none"
              />
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] p-1.5 text-[#EDF3FA] disabled:opacity-40"
            title="Annuler"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] p-1.5 text-[#EDF3FA] disabled:opacity-40"
            title="Rétablir"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCreateCustomGraph}
            className="rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-xs font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
          >
            + Nouveau graphe
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-xs font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportJson}
          />
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-xs font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => router.push("/algorithm-studio")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#19C6D8] px-3 py-1.5 text-xs font-semibold text-[#0B1120] hover:bg-[#38D6E6]"
          >
            <Play className="h-3.5 w-3.5" />
            Exécuter
          </button>
        </div>
      </div>

      {/* Mode Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#293B51] bg-[#111C2E] px-4 py-2 text-xs text-[#94A6BC]">
        <span>
          {tool === "select" &&
            "Glissez un sommet pour le déplacer, ou cliquez sur un sommet / une arête pour modifier ses propriétés."}
          {tool === "add-node" &&
            "Cliquez n'importe où sur le canvas pour créer un nouveau sommet."}
          {tool === "add-edge" &&
            (pendingEdgeSource
              ? `Sommet de départ sélectionné : "${pendingEdgeSource}". Cliquez sur le sommet d'arrivée.`
              : "Cliquez d'abord sur le sommet de départ, puis sur le sommet d'arrivée.")}
          {tool === "delete" &&
            "Cliquez sur un sommet ou une arête pour le supprimer."}
        </span>
        {activeGraph.category !== "custom" && (
          <button
            type="button"
            onClick={() => resetReferenceGraph(activeGraph.id)}
            className="inline-flex items-center gap-1 text-[#19C6D8] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Restaurer référence
          </button>
        )}
      </div>

      {/* Main 3-Zone Editor */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <GraphCanvas
          graph={activeGraph}
          sourceId={activeGraph.defaultSource}
          targetId={activeGraph.defaultTarget}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
          pendingEdgeSourceId={pendingEdgeSource}
          heightClass="h-[510px]"
          interactiveDrag={tool === "select"}
          onCanvasClick={handleCanvasClick}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onNodeDrag={handleNodeDrag}
        />

        {/* Right Inspector */}
        <div className="flex flex-col gap-3">
          {/* Graph Properties */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
              Propriétés du graphe
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-[#94A6BC]">Nom</label>
                <input
                  type="text"
                  value={activeGraph.name}
                  onChange={(e) =>
                    commitGraph({ ...activeGraph, name: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-[#EDF3FA] outline-none focus:border-[#19C6D8]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#94A6BC]">Graphe orienté</span>
                <button
                  type="button"
                  onClick={() =>
                    commitGraph({
                      ...activeGraph,
                      directed: !activeGraph.directed,
                      edges: activeGraph.edges.map((e) => ({
                        ...e,
                        directed: !activeGraph.directed,
                      })),
                    })
                  }
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    activeGraph.directed
                      ? "bg-[#19C6D8]/20 text-[#19C6D8]"
                      : "bg-[#293B51] text-[#94A6BC]"
                  }`}
                >
                  {activeGraph.directed ? "Orienté" : "Non orienté"}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {graphs
                  .filter((g) => g.category !== "custom")
                  .map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => selectGraph(g.id)}
                      className={`rounded border px-2 py-1 text-[11px] ${
                        g.id === activeGraph.id
                          ? "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                          : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
                      }`}
                    >
                      {g.id.toUpperCase()}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* Selected Element Inspector */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
              Inspecteur de sélection
            </h3>

            {selectedNode ? (
              <div className="space-y-2.5">
                <div className="font-mono-num text-sm font-bold text-[#19C6D8]">
                  Sommet {selectedNode.id}
                </div>
                <div>
                  <label className="mb-1 block text-[#94A6BC]">Libellé</label>
                  <input
                    type="text"
                    value={selectedNode.label}
                    onChange={(e) =>
                      commitGraph({
                        ...activeGraph,
                        nodes: activeGraph.nodes.map((n) =>
                          n.id === selectedNode.id
                            ? { ...n, label: e.target.value }
                            : n
                        ),
                      })
                    }
                    className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-[#EDF3FA]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[#94A6BC]">Quartier / Zone</label>
                  <input
                    type="text"
                    value={selectedNode.district ?? ""}
                    onChange={(e) =>
                      commitGraph({
                        ...activeGraph,
                        nodes: activeGraph.nodes.map((n) =>
                          n.id === selectedNode.id
                            ? { ...n, district: e.target.value }
                            : n
                        ),
                      })
                    }
                    className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-[#EDF3FA]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono-num text-[11px] text-[#94A6BC]">
                  <div className="rounded bg-[#111C2E] px-2 py-1">X: {selectedNode.x}</div>
                  <div className="rounded bg-[#111C2E] px-2 py-1">Y: {selectedNode.y}</div>
                </div>
              </div>
            ) : selectedEdge ? (
              <div className="space-y-3">
                <div className="font-mono-num text-sm font-bold text-[#19C6D8]">
                  Arête {selectedEdge.source} → {selectedEdge.target}
                </div>
                <div>
                  <label className="mb-1 block text-[#94A6BC]">
                    Poids (positif ou négatif)
                  </label>
                  <input
                    type="number"
                    value={selectedEdge.weight}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      commitGraph({
                        ...activeGraph,
                        edges: activeGraph.edges.map((ed) =>
                          ed.id === selectedEdge.id ? { ...ed, weight: val } : ed
                        ),
                      });
                    }}
                    className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 font-mono-num text-sm font-bold text-[#EDF3FA] outline-none focus:border-[#19C6D8]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      commitGraph({
                        ...activeGraph,
                        edges: activeGraph.edges.map((ed) =>
                          ed.id === selectedEdge.id
                            ? { ...ed, source: ed.target, target: ed.source }
                            : ed
                        ),
                      })
                    }
                    className="flex-1 rounded-lg border border-[#293B51] bg-[#111C2E] py-1.5 font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
                  >
                    Inverser le sens
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      commitGraph({
                        ...activeGraph,
                        edges: activeGraph.edges.filter(
                          (ed) => ed.id !== selectedEdge.id
                        ),
                      });
                      setSelectedEdgeId(null);
                    }}
                    className="rounded-lg border border-[#F05D68]/50 bg-[#F05D68]/15 px-3 py-1.5 font-medium text-[#F05D68]"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[#94A6BC]">
                Cliquez sur un sommet ou une arête sur le graphe pour inspecter et éditer ses attributs.
              </p>
            )}
          </div>

          {/* Live Validation Panel */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
              Validation structurelle
            </h3>
            {validation.valid ? (
              <div className="flex items-center gap-2 text-[#27C98B]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Graphe structurellement valide ({activeGraph.nodes.length} sommets, {activeGraph.edges.length} arêtes).</span>
              </div>
            ) : (
              <div className="space-y-1 text-[#F05D68]">
                {validation.errors.map((err, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{err.message}</span>
                  </div>
                ))}
              </div>
            )}

            {validation.hasNegativeWeights && (
              <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-[#F2B84B]/40 bg-[#F2B84B]/10 p-2.5 text-[#F2B84B]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  {validation.negativeEdges.length} arc(s) négatif(s) détecté(s) : recommandé pour Bellman-Ford.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

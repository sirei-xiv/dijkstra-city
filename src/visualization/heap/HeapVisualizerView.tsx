"use client";

import React from "react";
import { ArrowRight, Layers, Repeat } from "lucide-react";
import type { HeapEntry, HeapSubEvent } from "@/engine/types";

interface HeapVisualizerViewProps {
  heap: HeapEntry[];
  heapEvent?: HeapSubEvent;
  totalSwaps?: number;
  compact?: boolean;
}

const OP_LABELS: Record<string, { label: string; color: string }> = {
  insert: { label: "insert()", color: "#19C6D8" },
  extractMin: { label: "extractMin()", color: "#F2B84B" },
  decreaseKey: { label: "decreaseKey()", color: "#27C98B" },
  heapifyUp: { label: "heapifyUp()", color: "#A78BFA" },
  heapifyDown: { label: "heapifyDown()", color: "#478BFF" },
};

function computeTreeLayout(entries: HeapEntry[], width: number) {
  const levels = Math.max(1, Math.floor(Math.log2(Math.max(1, entries.length))) + 1);
  const levelHeight = 76;
  const topPad = 42;

  return entries.map((entry, idx) => {
    const level = Math.floor(Math.log2(idx + 1));
    const levelStart = Math.pow(2, level) - 1;
    const posInLevel = idx - levelStart;
    const nodesInLevel = Math.pow(2, level);
    const slotWidth = width / nodesInLevel;
    const x = slotWidth * (posInLevel + 0.5);
    const y = topPad + level * levelHeight;
    return { entry, idx, level, x, y, totalHeight: topPad + levels * levelHeight };
  });
}

export function HeapVisualizerView({
  heap,
  heapEvent,
  totalSwaps = 0,
  compact = false,
}: HeapVisualizerViewProps) {
  const svgWidth = 680;
  const layout = computeTreeLayout(heap, svgWidth);
  const svgHeight = Math.max(210, (layout[0]?.totalHeight ?? 200) + 12);

  const activeIdx = heapEvent?.activeIndex;
  const parentIdx = heapEvent?.parentIndex;
  const childSet = new Set(heapEvent?.childIndices ?? []);
  const swappedSet = new Set(heapEvent?.swappedIndices ?? []);

  const opMeta = heapEvent
    ? OP_LABELS[heapEvent.operation] ?? {
        label: heapEvent.operation,
        color: "#19C6D8",
      }
    : null;

  return (
    <div className="flex flex-col gap-4">
      {/* Binary Tree Representation */}
      <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#19C6D8]" />
            <h3 className="text-sm font-semibold text-[#EDF3FA]">
              Arbre Binaire Minimum (Min-Heap réel)
            </h3>
          </div>
          <div className="flex items-center gap-3 font-mono-num text-xs">
            <span className="rounded-md border border-[#293B51] bg-[#111C2E] px-2 py-0.5 text-[#94A6BC]">
              Taille : <strong className="text-[#EDF3FA]">{heap.length}</strong>
            </span>
            <span className="rounded-md border border-[#293B51] bg-[#111C2E] px-2 py-0.5 text-[#94A6BC]">
              Racine :{" "}
              <strong className="text-[#19C6D8]">
                {heap[0] ? `${heap[0].nodeId} (${heap[0].priority})` : "Vide"}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#293B51] bg-[#111C2E] px-2 py-0.5 text-[#94A6BC]">
              <Repeat className="h-3 w-3 text-[#F2B84B]" />
              Échanges : <strong className="text-[#F2B84B]">{totalSwaps}</strong>
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-lg border border-[#293B51] bg-[#0B1120]">
          {heap.length === 0 ? (
            <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-[#94A6BC]">
              <Layers className="mb-2 h-6 w-6 opacity-40" />
              <p>Le tas binaire minimum est actuellement vide.</p>
              <p className="mt-1 text-[11px] opacity-75">
                Lancez Dijkstra sur un graphe pour observer insert, extractMin et decreaseKey.
              </p>
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className={`w-full ${compact ? "h-[200px]" : "h-[270px]"}`}
            >
              {/* Parent-Child Links */}
              {layout.map((node) => {
                if (node.idx === 0) return null;
                const pIdx = Math.floor((node.idx - 1) / 2);
                const parent = layout[pIdx];
                if (!parent) return null;

                const isSwappedLink =
                  swappedSet.has(node.idx) && swappedSet.has(pIdx);
                const isCompareLink =
                  (activeIdx === node.idx && parentIdx === pIdx) ||
                  (activeIdx === pIdx && childSet.has(node.idx));

                return (
                  <line
                    key={`link-${pIdx}-${node.idx}`}
                    x1={parent.x}
                    y1={parent.y}
                    x2={node.x}
                    y2={node.y}
                    stroke={
                      isSwappedLink
                        ? "#27C98B"
                        : isCompareLink
                          ? "#F2B84B"
                          : "#293B51"
                    }
                    strokeWidth={isSwappedLink || isCompareLink ? 3 : 1.8}
                  />
                );
              })}

              {/* Heap Nodes */}
              {layout.map((node) => {
                const isRoot = node.idx === 0;
                const isSwapped = swappedSet.has(node.idx);
                const isActive = activeIdx === node.idx;
                const isParent = parentIdx === node.idx;
                const isChild = childSet.has(node.idx);

                let fill = "#172438";
                let stroke = isRoot ? "#19C6D8" : "#3E5470";
                let textFill = "#EDF3FA";

                if (isParent || isChild) {
                  stroke = "#19C6D8";
                  fill = "#122B3B";
                }
                if (isActive) {
                  fill = "#F2B84B";
                  stroke = "#FDE68A";
                  textFill = "#0B1120";
                }
                if (isSwapped) {
                  fill = "#27C98B";
                  stroke = "#6EE7B7";
                  textFill = "#0B1120";
                }

                return (
                  <g
                    key={`hnode-${node.idx}-${node.entry.nodeId}`}
                    transform={`translate(${node.x}, ${node.y})`}
                  >
                    {isRoot && (
                      <text
                        y={-30}
                        textAnchor="middle"
                        fill="#19C6D8"
                        fontSize={10}
                        fontWeight={700}
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        MIN [0]
                      </text>
                    )}
                    <circle
                      r={23}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isRoot || isActive || isSwapped ? 2.6 : 1.8}
                    />
                    <text
                      y={-4}
                      textAnchor="middle"
                      fill={textFill}
                      fontSize={12}
                      fontWeight={700}
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {node.entry.nodeId}
                    </text>
                    <text
                      y={11}
                      textAnchor="middle"
                      fill={isActive || isSwapped ? "#0B1120" : "#19C6D8"}
                      fontSize={11}
                      fontWeight={600}
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      d={node.entry.priority}
                    </text>
                    {/* Index pill */}
                    <g transform="translate(22, 16)">
                      <rect
                        x={-10}
                        y={-8}
                        width={20}
                        height={15}
                        rx={4}
                        fill="#111C2E"
                        stroke="#293B51"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#94A6BC"
                        fontSize={9}
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {node.idx}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Synchronized Indexed Array [0..n-1] */}
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[#94A6BC]">
            <span>Tableau d&apos;indices synchronisé [0 .. {Math.max(0, heap.length - 1)}]</span>
            <span className="font-mono-num text-[11px]">
              parent(i)=⌊(i-1)/2⌋ · gauche=2i+1 · droite=2i+2
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {heap.length === 0 ? (
              <span className="font-mono-num text-xs text-[#94A6BC]">[ ]</span>
            ) : (
              heap.map((item, idx) => {
                const isSwapped = swappedSet.has(idx);
                const isActive = activeIdx === idx;
                const isRelated = parentIdx === idx || childSet.has(idx);
                return (
                  <div
                    key={`arr-${idx}-${item.nodeId}`}
                    className={`flex min-w-[68px] flex-col items-center rounded-lg border px-2.5 py-1.5 font-mono-num transition ${
                      isSwapped
                        ? "border-[#27C98B] bg-[#27C98B]/15 text-[#27C98B]"
                        : isActive
                          ? "border-[#F2B84B] bg-[#F2B84B]/15 text-[#F2B84B]"
                          : isRelated
                            ? "border-[#19C6D8] bg-[#19C6D8]/12 text-[#19C6D8]"
                            : "border-[#293B51] bg-[#111C2E] text-[#EDF3FA]"
                    }`}
                  >
                    <span className="text-[10px] text-[#94A6BC]">[{idx}]</span>
                    <span className="text-xs font-bold">{item.nodeId}</span>
                    <span className="text-[11px] opacity-90">
                      d={item.priority}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Operation Inspector & Before / After Comparison */}
      {!compact && (
        <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#EDF3FA]">
              Inspection de l&apos;opération &amp; Comparaison Avant / Après
            </h3>
            {opMeta ? (
              <span
                className="rounded-md px-2.5 py-1 font-mono-num text-xs font-semibold"
                style={{
                  backgroundColor: `${opMeta.color}22`,
                  color: opMeta.color,
                  border: `1px solid ${opMeta.color}55`,
                }}
              >
                {opMeta.label}
              </span>
            ) : (
              <span className="text-xs text-[#94A6BC]">
                Aucune opération tas sur cette étape
              </span>
            )}
          </div>

          {heapEvent ? (
            <div className="space-y-3">
              <p className="rounded-lg border border-[#293B51] bg-[#111C2E] px-3 py-2 text-xs leading-relaxed text-[#EDF3FA]">
                {heapEvent.message}
              </p>

              <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
                {/* Before */}
                <div className="rounded-lg border border-[#293B51] bg-[#0B1120] p-3">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#94A6BC]">
                    État Avant ({heapEvent.heapBefore.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono-num text-xs">
                    {heapEvent.heapBefore.length === 0 ? (
                      <span className="text-[#94A6BC]">[ vide ]</span>
                    ) : (
                      heapEvent.heapBefore.map((entry, i) => (
                        <span
                          key={`b-${i}-${entry.nodeId}`}
                          className="rounded border border-[#293B51] bg-[#172438] px-2 py-0.5 text-[#EDF3FA]"
                        >
                          [{i}] {entry.nodeId}:{entry.priority}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <ArrowRight className="mx-auto hidden h-5 w-5 text-[#19C6D8] md:block" />

                {/* After */}
                <div className="rounded-lg border border-[#19C6D8]/35 bg-[#0B1120] p-3">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#19C6D8]">
                    État Après ({heapEvent.heapAfter.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono-num text-xs">
                    {heapEvent.heapAfter.length === 0 ? (
                      <span className="text-[#94A6BC]">[ vide ]</span>
                    ) : (
                      heapEvent.heapAfter.map((entry, i) => {
                        const changed =
                          heapEvent.heapBefore[i]?.nodeId !== entry.nodeId ||
                          heapEvent.heapBefore[i]?.priority !== entry.priority;
                        return (
                          <span
                            key={`a-${i}-${entry.nodeId}`}
                            className={`rounded border px-2 py-0.5 ${
                              changed
                                ? "border-[#27C98B]/60 bg-[#27C98B]/15 text-[#27C98B]"
                                : "border-[#293B51] bg-[#172438] text-[#EDF3FA]"
                            }`}
                          >
                            [{i}] {entry.nodeId}:{entry.priority}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#94A6BC]">
              Avancez vers une étape de type <span className="font-mono-num text-[#19C6D8]">TAS</span>{" "}
              (insert, extractMin, decreaseKey, heapifyUp ou heapifyDown) pour inspecter le différentiel Avant / Après.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

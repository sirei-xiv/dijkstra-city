"use client";

import React from "react";
import type { AlgorithmEvent, Graph, NodeStatus } from "@/engine/types";
import {
  formatDistance,
  getNodeStatusColor,
  getNodeStatusLabel,
} from "@/utils/format";

interface DistanceTableProps {
  graph: Graph;
  event: AlgorithmEvent | null;
  sourceId: string;
  compact?: boolean;
  onSelectNode?: (nodeId: string) => void;
}

export function DistanceTable({
  graph,
  event,
  sourceId,
  compact = false,
  onSelectNode,
}: DistanceTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#293B51] bg-[#172438]">
      <div className="flex items-center justify-between border-b border-[#293B51] px-4 py-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A6BC]">
          Tableau des distances
        </h3>
        <span className="font-mono-num text-[11px] text-[#94A6BC]">
          Source : <strong className="text-[#478BFF]">{sourceId}</strong>
        </span>
      </div>

      <div className={`overflow-y-auto ${compact ? "max-h-[220px]" : "max-h-[340px]"}`}>
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 bg-[#111C2E] text-[11px] uppercase tracking-wider text-[#94A6BC]">
            <tr>
              <th className="px-3.5 py-2 font-semibold">Sommet</th>
              <th className="px-3 py-2 font-semibold">Distance</th>
              <th className="px-3 py-2 font-semibold">Préd.</th>
              <th className="px-3 py-2 font-semibold">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#293B51]/60">
            {graph.nodes.map((node) => {
              const dist = event
                ? event.distances[node.id]
                : node.id === sourceId
                  ? 0
                  : Infinity;
              const pred = event ? event.predecessors[node.id] : null;
              const status: NodeStatus = event
                ? event.nodeStatuses[node.id] ?? "unvisited"
                : node.id === sourceId
                  ? "source"
                  : "unvisited";

              const palette = getNodeStatusColor(status);
              const isHighlighted =
                event?.nodeId === node.id || event?.targetNodeId === node.id;

              return (
                <tr
                  key={node.id}
                  onClick={() => onSelectNode?.(node.id)}
                  className={`transition-colors ${
                    onSelectNode ? "cursor-pointer hover:bg-[#111C2E]/80" : ""
                  } ${isHighlighted ? "bg-[#19C6D8]/10" : ""}`}
                >
                  <td className="px-3.5 py-2 font-mono-num font-semibold text-[#EDF3FA]">
                    {node.id}
                    {node.label !== node.id && !compact && (
                      <span className="ml-1.5 font-sans text-[11px] font-normal text-[#94A6BC]">
                        ({node.label})
                      </span>
                    )}
                  </td>
                  <td
                    className={`px-3 py-2 font-mono-num font-bold ${
                      dist === -Infinity
                        ? "text-[#F05D68]"
                        : dist === Infinity
                          ? "text-[#94A6BC]"
                          : status === "path"
                            ? "text-[#27C98B]"
                            : "text-[#EDF3FA]"
                    }`}
                  >
                    {formatDistance(dist)}
                  </td>
                  <td className="px-3 py-2 font-mono-num text-[#94A6BC]">
                    {pred ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: palette.badgeBg,
                        color: palette.text,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: palette.fill }}
                      />
                      {getNodeStatusLabel(status)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

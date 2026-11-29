"use client";

import React, { useMemo, useRef, useState } from "react";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import type {
  AlgorithmEvent,
  Graph,
  GraphEdge,
  GraphNode,
  NodeStatus,
} from "@/engine/types";
import { formatDistance, getNodeStatusColor } from "@/utils/format";

export interface GraphCanvasProps {
  graph: Graph;
  event?: AlgorithmEvent | null;
  sourceId?: string;
  targetId?: string;
  selectedNodeId?: string | null;
  selectedEdgeId?: string | null;
  pendingEdgeSourceId?: string | null;
  heightClass?: string;
  compact?: boolean;
  interactiveDrag?: boolean;
  onNodeClick?: (node: GraphNode) => void;
  onEdgeClick?: (edge: GraphEdge) => void;
  onCanvasClick?: (coords: { x: number; y: number }) => void;
  onNodeDrag?: (nodeId: string, x: number, y: number) => void;
}

const NODE_RADIUS = 24;

export function GraphCanvas({
  graph,
  event,
  sourceId,
  targetId,
  selectedNodeId,
  selectedEdgeId,
  pendingEdgeSourceId,
  heightClass = "h-[430px]",
  compact = false,
  interactiveDrag = false,
  onNodeClick,
  onEdgeClick,
  onCanvasClick,
  onNodeDrag,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const panOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  // Compute bounding box so every graph fits harmoniously
  const viewBounds = useMemo(() => {
    if (graph.nodes.length === 0) {
      return { minX: 0, minY: 0, width: 840, height: 460 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of graph.nodes) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    }
    const padX = 95;
    const padY = 80;
    const width = Math.max(460, maxX - minX + padX * 2);
    const height = Math.max(320, maxY - minY + padY * 2);
    return {
      minX: minX - padX,
      minY: minY - padY,
      width,
      height,
    };
  }, [graph.nodes]);

  const nodeMap = useMemo(() => {
    const m = new Map<string, GraphNode>();
    for (const n of graph.nodes) m.set(n.id, n);
    return m;
  }, [graph.nodes]);

  // Detect reverse/parallel edges to curve them cleanly
  const edgeCurveMap = useMemo(() => {
    const map = new Map<string, number>();
    const pairCounts = new Map<string, GraphEdge[]>();

    for (const edge of graph.edges) {
      const key =
        edge.source < edge.target
          ? `${edge.source}__${edge.target}`
          : `${edge.target}__${edge.source}`;
      const list = pairCounts.get(key) ?? [];
      list.push(edge);
      pairCounts.set(key, list);
    }

    for (const list of pairCounts.values()) {
      if (list.length === 1) {
        map.set(list[0].id, 0);
      } else {
        list.forEach((edge, idx) => {
          const offset = (idx - (list.length - 1) / 2) * 34;
          map.set(edge.id, offset);
        });
      }
    }
    return map;
  }, [graph.edges]);

  const activeEdgeSet = useMemo(
    () => new Set(event?.activeEdgeIds ?? []),
    [event]
  );
  const relaxedEdgeSet = useMemo(
    () => new Set(event?.relaxedEdgeIds ?? []),
    [event]
  );
  const pathEdgeSet = useMemo(
    () => new Set(event?.pathEdgeIds ?? []),
    [event]
  );

  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const vbWidth = viewBounds.width / zoom;
    const vbHeight = viewBounds.height / zoom;
    const vbX = viewBounds.minX + (viewBounds.width - vbWidth) / 2 - pan.x;
    const vbY = viewBounds.minY + (viewBounds.height - vbHeight) / 2 - pan.y;

    const scale = Math.min(rect.width / vbWidth, rect.height / vbHeight);
    const renderedW = vbWidth * scale;
    const renderedH = vbHeight * scale;
    const offsetX = (rect.width - renderedW) / 2;
    const offsetY = (rect.height - renderedH) / 2;

    return {
      x: Math.round(vbX + (clientX - rect.left - offsetX) / scale),
      y: Math.round(vbY + (clientY - rect.top - offsetY) / scale),
    };
  };

  const handleSvgMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).dataset.canvasBg === "true") {
      if (onCanvasClick) {
        const pt = clientToSvgCoords(e.clientX, e.clientY);
        onCanvasClick(pt);
        return;
      }
      setIsPanning(true);
      panOriginRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (draggingNodeId && interactiveDrag && onNodeDrag) {
      const pt = clientToSvgCoords(e.clientX, e.clientY);
      onNodeDrag(draggingNodeId, pt.x, pt.y);
      return;
    }
    if (isPanning && panOriginRef.current) {
      const dx = (e.clientX - panOriginRef.current.x) / zoom;
      const dy = (e.clientY - panOriginRef.current.y) / zoom;
      setPan({
        x: panOriginRef.current.panX + dx,
        y: panOriginRef.current.panY + dy,
      });
    }
  };

  const handleSvgMouseUp = () => {
    setDraggingNodeId(null);
    setIsPanning(false);
    panOriginRef.current = null;
  };

  const vbWidth = viewBounds.width / zoom;
  const vbHeight = viewBounds.height / zoom;
  const vbX = viewBounds.minX + (viewBounds.width - vbWidth) / 2 - pan.x;
  const vbY = viewBounds.minY + (viewBounds.height - vbHeight) / 2 - pan.y;

  const markerSuffix = useMemo(
    () => `${graph.id}-${compact ? "c" : "f"}`,
    [graph.id, compact]
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-[#293B51] bg-[#0B1120] ${heightClass}`}
    >
      {/* Subtle coordinate grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(#293B51 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Zoom Controls */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-lg border border-[#293B51] bg-[#172438]/90 p-1 backdrop-blur">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
          className="rounded p-1.5 text-[#94A6BC] hover:bg-[#111C2E] hover:text-[#EDF3FA]"
          title="Zoom avant"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
          className="rounded p-1.5 text-[#94A6BC] hover:bg-[#111C2E] hover:text-[#EDF3FA]"
          title="Zoom arrière"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          className="rounded p-1.5 text-[#94A6BC] hover:bg-[#111C2E] hover:text-[#EDF3FA]"
          title="Recentrer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Interactive SVG Graph */}
      <svg
        ref={svgRef}
        viewBox={`${vbX} ${vbY} ${vbWidth} ${vbHeight}`}
        className="h-full w-full select-none"
        onMouseDown={handleSvgMouseDown}
        onMouseMove={handleSvgMouseMove}
        onMouseUp={handleSvgMouseUp}
        onMouseLeave={handleSvgMouseUp}
      >
        <defs>
          {(
            [
              ["default", "#4B6484"],
              ["active", "#F2B84B"],
              ["relaxed", "#19C6D8"],
              ["path", "#27C98B"],
              ["negative", "#F05D68"],
              ["selected", "#19C6D8"],
            ] as const
          ).map(([name, color]) => (
            <marker
              key={name}
              id={`arrow-${markerSuffix}-${name}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={color} />
            </marker>
          ))}
        </defs>

        {/* Background click/pan catcher */}
        <rect
          x={vbX - 2000}
          y={vbY - 2000}
          width={vbWidth + 4000}
          height={vbHeight + 4000}
          fill="transparent"
          data-canvas-bg="true"
        />

        {/* Edges */}
        {graph.edges.map((edge) => {
          const from = nodeMap.get(edge.source);
          const to = nodeMap.get(edge.target);
          if (!from || !to) return null;

          const isDirected = edge.directed ?? graph.directed;
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;

          const startX = from.x + ux * (NODE_RADIUS + 2);
          const startY = from.y + uy * (NODE_RADIUS + 2);
          const endX = to.x - ux * (NODE_RADIUS + (isDirected ? 8 : 2));
          const endY = to.y - uy * (NODE_RADIUS + (isDirected ? 8 : 2));

          const curve = edgeCurveMap.get(edge.id) ?? 0;
          const nx = -uy;
          const ny = ux;
          const ctrlX = (startX + endX) / 2 + nx * curve;
          const ctrlY = (startY + endY) / 2 + ny * curve;

          // Midpoint on quadratic Bezier at t = 0.5
          const labelX = 0.25 * startX + 0.5 * ctrlX + 0.25 * endX;
          const labelY = 0.25 * startY + 0.5 * ctrlY + 0.25 * endY;

          const isPath = pathEdgeSet.has(edge.id);
          const isActive = activeEdgeSet.has(edge.id);
          const isRelaxed = relaxedEdgeSet.has(edge.id);
          const isNegative = edge.weight < 0;
          const isSelected = selectedEdgeId === edge.id;

          let stroke = "#4B6484";
          let strokeWidth = 2.2;
          let markerKey = "default";
          let dashArray: string | undefined = isNegative ? "6 4" : undefined;

          if (isNegative) {
            stroke = "#F05D68";
            markerKey = "negative";
            strokeWidth = 2.5;
          }
          if (isRelaxed) {
            stroke = "#19C6D8";
            markerKey = "relaxed";
            strokeWidth = 2.6;
          }
          if (isActive) {
            stroke = "#F2B84B";
            markerKey = "active";
            strokeWidth = 3.6;
            dashArray = undefined;
          }
          if (isPath) {
            stroke = "#27C98B";
            markerKey = "path";
            strokeWidth = 4.4;
            dashArray = undefined;
          }
          if (isSelected) {
            stroke = "#19C6D8";
            markerKey = "selected";
            strokeWidth = 3.8;
          }

          const pathD =
            curve === 0
              ? `M ${startX} ${startY} L ${endX} ${endY}`
              : `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

          return (
            <g
              key={edge.id}
              onClick={(e) => {
                e.stopPropagation();
                onEdgeClick?.(edge);
              }}
              className={onEdgeClick ? "cursor-pointer" : undefined}
            >
              {/* Invisible thick hit target */}
              <path d={pathD} fill="none" stroke="transparent" strokeWidth={16} />

              {/* Glow underlay for optimal path or active relaxation */}
              {(isPath || isActive) && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={isPath ? "#27C98B" : "#F2B84B"}
                  strokeWidth={strokeWidth + 6}
                  strokeOpacity={0.2}
                  strokeLinecap="round"
                />
              )}

              <path
                d={pathD}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeLinecap="round"
                markerEnd={
                  isDirected ? `url(#arrow-${markerSuffix}-${markerKey})` : undefined
                }
              />

              {/* Weight Pill */}
              <g transform={`translate(${labelX}, ${labelY})`}>
                <rect
                  x={isNegative ? -17 : -14}
                  y={-11}
                  width={isNegative ? 34 : 28}
                  height={22}
                  rx={6}
                  fill={
                    isPath
                      ? "#12382B"
                      : isActive
                        ? "#3B2D12"
                        : isNegative
                          ? "#3A1620"
                          : "#111C2E"
                  }
                  stroke={stroke}
                  strokeWidth={1.3}
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={
                    isPath
                      ? "#6EE7B7"
                      : isActive
                        ? "#FDE68A"
                        : isNegative
                          ? "#FDA4AF"
                          : "#EDF3FA"
                  }
                  fontSize={12}
                  fontWeight={700}
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {edge.weight}
                </text>
              </g>
            </g>
          );
        })}

        {/* Nodes */}
        {graph.nodes.map((node) => {
          const status: NodeStatus =
            event?.nodeStatuses[node.id] ??
            (node.id === sourceId ? "source" : "unvisited");
          const palette = getNodeStatusColor(status);
          const dist = event?.distances[node.id];
          const isSelected = selectedNodeId === node.id;
          const isPendingSrc = pendingEdgeSourceId === node.id;
          const isTarget = targetId === node.id;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onMouseDown={(e) => {
                if (interactiveDrag) {
                  e.stopPropagation();
                  setDraggingNodeId(node.id);
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
                onNodeClick?.(node);
              }}
              className="cursor-pointer"
            >
              {/* Selection or active pulse halo */}
              {(status === "current" ||
                status === "path" ||
                status === "negative-cycle" ||
                isSelected ||
                isPendingSrc) && (
                <circle
                  r={NODE_RADIUS + 7}
                  fill="none"
                  stroke={
                    isPendingSrc
                      ? "#F2B84B"
                      : isSelected
                        ? "#19C6D8"
                        : palette.fill
                  }
                  strokeWidth={2}
                  strokeOpacity={0.55}
                  strokeDasharray={isPendingSrc ? "4 3" : undefined}
                />
              )}

              {/* Target destination subtle outer ring */}
              {isTarget && (
                <circle
                  r={NODE_RADIUS + 4}
                  fill="none"
                  stroke="#27C98B"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                />
              )}

              {/* Main node circle */}
              <circle
                r={NODE_RADIUS}
                fill={palette.fill}
                stroke={isSelected ? "#EDF3FA" : palette.stroke}
                strokeWidth={isSelected ? 3 : 2.2}
              />

              {/* Node ID */}
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fill={
                  status === "current" || status === "discovered" || status === "path"
                    ? "#0B1120"
                    : "#EDF3FA"
                }
                fontSize={node.id.length > 2 ? 11 : 14}
                fontWeight={700}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {node.id}
              </text>

              {/* Distance Badge above node when event exists */}
              {event && (
                <g transform={`translate(0, ${-NODE_RADIUS - 15})`}>
                  <rect
                    x={-22}
                    y={-10}
                    width={44}
                    height={19}
                    rx={5}
                    fill="#111C2E"
                    stroke={palette.stroke}
                    strokeWidth={1}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={
                      dist === -Infinity
                        ? "#F05D68"
                        : dist === Infinity
                          ? "#94A6BC"
                          : "#EDF3FA"
                    }
                    fontSize={11}
                    fontWeight={600}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {formatDistance(dist)}
                  </text>
                </g>
              )}

              {/* District / Label caption below node when label differs from id */}
              {!compact && (node.district || node.label !== node.id) && (
                <text
                  y={NODE_RADIUS + 16}
                  textAnchor="middle"
                  fill="#94A6BC"
                  fontSize={10.5}
                  fontWeight={500}
                >
                  {node.label !== node.id ? node.label : node.district}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Compact Legend */}
      {!compact && (
        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#293B51] bg-[#111C2E]/90 px-3 py-1.5 text-[11px] text-[#94A6BC] backdrop-blur">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#478BFF]" />
            Source
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#19C6D8]" />
            Découvert
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F2B84B]" />
            En cours
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-[#478BFF] bg-[#2A4365]" />
            Traité
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C98B]" />
            Chemin optimal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F05D68]" />
            Négatif / Cycle
          </span>
        </div>
      )}
    </div>
  );
}

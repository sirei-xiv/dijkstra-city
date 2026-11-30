"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Car,
  Compass,
  Eye,
  Layers,
  Map as MapIcon,
  Moon,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Sun,
  WifiOff,
} from "lucide-react";
import { useSimulation } from "@/store/simulationStore";
import { runAlgorithm } from "@/engine";
import type { GraphNode } from "@/engine/types";
import { formatDistance } from "@/utils/format";

type CameraMode = "aerial" | "chase" | "cockpit";
type MapRenderMode = "offline-canvas" | "maplibre";

interface TaxiPose {
  lat: number;
  lng: number;
  xNorm: number;
  yNorm: number;
  headingDeg: number;
  segmentIndex: number;
  fromNode: string;
  toNode: string;
  progress: number;
}

const DAKAR_CENTER: [number, number] = [-17.468, 14.703];

// Realistic coastline polygon of Cap-Vert / Dakar Peninsula (lng, lat) for the offline schematic map
const DAKAR_COASTLINE_GEO: Array<[number, number]> = [
  [-17.422, 14.661],
  [-17.434, 14.658],
  [-17.448, 14.669],
  [-17.463, 14.677],
  [-17.476, 14.691],
  [-17.486, 14.708],
  [-17.508, 14.723],
  [-17.529, 14.744],
  [-17.517, 14.756],
  [-17.493, 14.759],
  [-17.473, 14.763],
  [-17.452, 14.749],
  [-17.431, 14.731],
  [-17.425, 14.702],
  [-17.422, 14.661],
];

const GEO_BOUNDS = {
  minLng: -17.532,
  maxLng: -17.418,
  minLat: 14.655,
  maxLat: 14.768,
};

const CARTO_API_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim() || "";

const DARK_RASTER_TILES = [
  "https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
  "https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
  "https://c.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png",
];

const LIGHT_RASTER_TILES = [
  "https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
  "https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
  "https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png",
];

function getMapLibreStyle(dark: boolean) {
  if (CARTO_API_KEY) {
    const styleName = dark ? "dark-matter-gl-style" : "voyager-gl-style";
    return `https://basemaps.cartocdn.com/gl/${styleName}/style.json?key=${encodeURIComponent(CARTO_API_KEY)}`;
  }

  return {
    version: 8 as const,
    sources: {
      "carto-raster": {
        type: "raster" as const,
        tiles: dark ? DARK_RASTER_TILES : LIGHT_RASTER_TILES,
        tileSize: 256,
        attribution: "© OpenStreetMap contributors · © CARTO",
      },
    },
    layers: [
      {
        id: "map-background",
        type: "background" as const,
        paint: {
          "background-color": dark ? "#0B1120" : "#E2E8F0",
        },
      },
      {
        id: "carto-raster-tiles",
        type: "raster" as const,
        source: "carto-raster",
        minzoom: 0,
        maxzoom: 19,
      },
    ],
  };
}

function projectGeoToCanvas(lng: number, lat: number, w: number, h: number) {
  const x =
    ((lng - GEO_BOUNDS.minLng) / (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng)) * w;
  const y =
    (1 - (lat - GEO_BOUNDS.minLat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat)) *
    h;
  return { x, y };
}

export default function CityExplorerPage() {
  const { activeGraph, algorithm, sourceId, targetId, selectGraph, setSourceId, setTargetId } =
    useSimulation();

  // Default to Graph D if active graph lacks geo coords
  const geoGraph = useMemo(() => {
    const hasGeo = activeGraph.nodes.some((n) => n.geo);
    return hasGeo ? activeGraph : activeGraph;
  }, [activeGraph]);

  const [renderMode, setRenderMode] = useState<MapRenderMode>("maplibre");
  const [mapLibreError, setMapLibreError] = useState<string | null>(null);
  const [darkMap, setDarkMap] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>("aerial");
  const [showGraphLayer, setShowGraphLayer] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showTraffic, setShowTraffic] = useState(false);
  const [showTaxi, setShowTaxi] = useState(true);

  const [taxiPlaying, setTaxiPlaying] = useState(false);
  const [taxiProgress, setTaxiProgress] = useState(0); // 0..1 across optimal path
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<unknown>(null);

  // Compute optimal path for the active graph using our pure TS engine
  const routeResult = useMemo(() => {
    const resolvedTarget =
      targetId ?? geoGraph.defaultTarget ?? geoGraph.nodes[geoGraph.nodes.length - 1]?.id;
    try {
      return runAlgorithm(geoGraph, algorithm, sourceId, {
        targetId: resolvedTarget,
        forceRunOnNegative: true,
      });
    } catch {
      return null;
    }
  }, [geoGraph, algorithm, sourceId, targetId]);

  const pathNodes = useMemo(() => {
    if (!routeResult?.targetPath) return [];
    const byId = new Map(geoGraph.nodes.map((n) => [n.id, n]));
    return routeResult.targetPath
      .map((id) => byId.get(id))
      .filter((n): n is GraphNode => Boolean(n && n.geo));
  }, [routeResult, geoGraph.nodes]);

  // Reset taxi when path changes
  useEffect(() => {
    setTaxiProgress(0);
    setTaxiPlaying(false);
  }, [geoGraph.id, sourceId, targetId, algorithm]);

  // Smooth RAF animation for the taxi along the optimal path
  useEffect(() => {
    if (!taxiPlaying || pathNodes.length < 2) return;
    let rafId = 0;
    let lastTs: number | null = null;

    const tick = (now: number) => {
      if (lastTs === null) {
        lastTs = now;
        rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.max(0, Math.min(0.1, (now - lastTs) / 1000));
      lastTs = now;
      setTaxiProgress((prev) => {
        const safePrev = Number.isFinite(prev) ? Math.min(1, Math.max(0, prev)) : 0;
        const next = safePrev + dt * 0.14;
        if (next >= 1) {
          setTaxiPlaying(false);
          return 1;
        }
        return next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [taxiPlaying, pathNodes.length]);

  // Compute interpolated TaxiPose from taxiProgress
  const taxiPose: TaxiPose | null = useMemo(() => {
    if (pathNodes.length < 2) return null;
    const totalSegments = pathNodes.length - 1;
    const safeProgress = Number.isFinite(taxiProgress)
      ? Math.min(1, Math.max(0, taxiProgress))
      : 0;
    const scaled = Math.min(safeProgress * totalSegments, totalSegments - 0.0001);
    const segIdx = Math.min(Math.max(0, Math.floor(scaled)), totalSegments - 1);
    const localT = Math.min(1, Math.max(0, scaled - segIdx));
    const a = pathNodes[segIdx];
    const b = pathNodes[Math.min(segIdx + 1, pathNodes.length - 1)];
    if (!a?.geo || !b?.geo) return null;

    const lat = a.geo.lat + (b.geo.lat - a.geo.lat) * localT;
    const lng = a.geo.lng + (b.geo.lng - a.geo.lng) * localT;
    const dx = b.geo.lng - a.geo.lng;
    const dy = b.geo.lat - a.geo.lat;
    const headingDeg = (Math.atan2(dx, dy) * 180) / Math.PI;

    return {
      lat,
      lng,
      xNorm: (lng - GEO_BOUNDS.minLng) / (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng),
      yNorm: 1 - (lat - GEO_BOUNDS.minLat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat),
      headingDeg,
      segmentIndex: segIdx,
      fromNode: a.label,
      toNode: b.label,
      progress: safeProgress,
    };
  }, [pathNodes, taxiProgress]);

  // Initialize MapLibre GL JS with graceful offline fallback
  useEffect(() => {
    if (renderMode !== "maplibre" || !mapContainerRef.current) return;

    let cancelled = false;
    let mapObj: {
      remove: () => void;
      on: (event: string, cb: (...args: unknown[]) => void) => void;
      addSource: (id: string, src: unknown) => void;
      addLayer: (layer: unknown) => void;
      getSource: (id: string) => { setData?: (d: unknown) => void } | undefined;
      flyTo: (opts: unknown) => void;
      easeTo: (opts: unknown) => void;
    } | null = null;

    (async () => {
      try {
        const maplibregl = (await import("maplibre-gl")).default;
        if (cancelled || !mapContainerRef.current) return;

        const map = new maplibregl.Map({
          container: mapContainerRef.current,
          center: DAKAR_CENTER,
          zoom: 12.2,
          pitch: cameraMode === "aerial" ? 42 : 62,
          bearing: -15,
          style: getMapLibreStyle(darkMap),
          transformRequest: (url) => {
            if (
              CARTO_API_KEY &&
              url.includes("cartocdn.com") &&
              !url.includes("key=")
            ) {
              const sep = url.includes("?") ? "&" : "?";
              return {
                url: `${url}${sep}key=${encodeURIComponent(CARTO_API_KEY)}`,
              };
            }
            return { url };
          },
        });

        mapObj = map as unknown as typeof mapObj;
        mapInstanceRef.current = map;

        let tileErrors = 0;
        map.on("error", () => {
          tileErrors++;
          if (tileErrors >= 2 && !cancelled) {
            setMapLibreError(
              "Tuiles cartographiques inaccessibles (mode hors-ligne activé automatiquement)."
            );
            setRenderMode("offline-canvas");
          }
        });

        map.on("load", () => {
          if (cancelled) return;

          // Add subtle 3D extruded buildings when CARTO Vector GL source is available
          if (CARTO_API_KEY) {
            try {
              const styleObj = map.getStyle();
              const hasCartoSource = Boolean(styleObj?.sources?.["carto"]);
              if (hasCartoSource && !map.getLayer("dakar-3d-buildings")) {
                map.addLayer({
                  id: "dakar-3d-buildings",
                  type: "fill-extrusion",
                  source: "carto",
                  "source-layer": "building",
                  minzoom: 12.5,
                  paint: {
                    "fill-extrusion-color": darkMap ? "#1E304B" : "#CBD5E1",
                    "fill-extrusion-height": [
                      "coalesce",
                      ["get", "render_height"],
                      14,
                    ],
                    "fill-extrusion-base": [
                      "coalesce",
                      ["get", "render_min_height"],
                      0,
                    ],
                    "fill-extrusion-opacity": 0.65,
                  },
                });
              }
            } catch {
              // Ignore if style does not expose a building layer
            }
          }

          const edgeFeatures = geoGraph.edges
            .map((e) => {
              const u = geoGraph.nodes.find((n) => n.id === e.source);
              const v = geoGraph.nodes.find((n) => n.id === e.target);
              if (!u?.geo || !v?.geo) return null;
              return {
                type: "Feature" as const,
                properties: { weight: e.weight, id: e.id },
                geometry: {
                  type: "LineString" as const,
                  coordinates: [
                    [u.geo.lng, u.geo.lat],
                    [v.geo.lng, v.geo.lat],
                  ],
                },
              };
            })
            .filter((f): f is NonNullable<typeof f> => f !== null);

          const pathCoords = pathNodes
            .filter((n) => n.geo)
            .map((n) => [n.geo!.lng, n.geo!.lat]);

          const nodeFeatures = geoGraph.nodes
            .filter((n) => n.geo)
            .map((n) => ({
              type: "Feature" as const,
              properties: {
                id: n.id,
                label: n.label,
                isSource: n.id === sourceId,
                isTarget: n.id === (targetId ?? geoGraph.defaultTarget),
                isPath: routeResult?.targetPath?.includes(n.id) ?? false,
              },
              geometry: {
                type: "Point" as const,
                coordinates: [n.geo!.lng, n.geo!.lat],
              },
            }));

          map.addSource("graph-edges", {
            type: "geojson",
            data: { type: "FeatureCollection", features: edgeFeatures },
          });

          map.addLayer({
            id: "graph-edges-layer",
            type: "line",
            source: "graph-edges",
            paint: {
              "line-color": showTraffic ? "#F2B84B" : "#478BFF",
              "line-width": 3,
              "line-opacity": showGraphLayer ? 0.65 : 0,
            },
          });

          map.addSource("optimal-path", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features:
                pathCoords.length >= 2
                  ? [
                      {
                        type: "Feature",
                        properties: {},
                        geometry: { type: "LineString", coordinates: pathCoords },
                      },
                    ]
                  : [],
            },
          });

          map.addLayer({
            id: "optimal-path-glow",
            type: "line",
            source: "optimal-path",
            paint: {
              "line-color": "#27C98B",
              "line-width": 10,
              "line-opacity": 0.28,
            },
          });

          map.addLayer({
            id: "optimal-path-layer",
            type: "line",
            source: "optimal-path",
            paint: {
              "line-color": "#27C98B",
              "line-width": 4.5,
            },
          });

          map.addSource("graph-nodes", {
            type: "geojson",
            data: { type: "FeatureCollection", features: nodeFeatures },
          });

          map.addLayer({
            id: "graph-nodes-layer",
            type: "circle",
            source: "graph-nodes",
            paint: {
              "circle-radius": 7,
              "circle-color": [
                "case",
                ["get", "isSource"],
                "#478BFF",
                ["get", "isPath"],
                "#27C98B",
                "#19C6D8",
              ],
              "circle-stroke-width": 2,
              "circle-stroke-color": "#0B1120",
              "circle-opacity": showGraphLayer ? 1 : 0,
            },
          });

          map.addSource("taxi-source", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features:
                pathCoords.length > 0
                  ? [
                      {
                        type: "Feature",
                        properties: {},
                        geometry: { type: "Point", coordinates: pathCoords[0] },
                      },
                    ]
                  : [],
            },
          });

          map.addLayer({
            id: "taxi-halo",
            type: "circle",
            source: "taxi-source",
            paint: {
              "circle-radius": 15,
              "circle-color": "#F2B84B",
              "circle-opacity": showTaxi ? 0.28 : 0,
            },
          });

          map.addLayer({
            id: "taxi-marker",
            type: "circle",
            source: "taxi-source",
            paint: {
              "circle-radius": 8,
              "circle-color": "#F2B84B",
              "circle-stroke-width": 2.5,
              "circle-stroke-color": "#0B1120",
              "circle-opacity": showTaxi ? 1 : 0,
            },
          });
        });
      } catch {
        if (!cancelled) {
          setMapLibreError(
            "WebGL ou MapLibre indisponible — basculement sur la carte locale hors-ligne de Dakar."
          );
          setRenderMode("offline-canvas");
        }
      }
    })();

    return () => {
      cancelled = true;
      mapObj?.remove();
      mapInstanceRef.current = null;
    };
    // Re-init map when core style/graph/layers change
  }, [renderMode, darkMap, geoGraph, sourceId, targetId, pathNodes, showGraphLayer, showTraffic, showTaxi, routeResult, cameraMode]);

  // Update Taxi position in MapLibre live without re-creating map
  useEffect(() => {
    if (renderMode !== "maplibre" || !taxiPose || !mapInstanceRef.current) return;
    const map = mapInstanceRef.current as {
      getSource?: (id: string) => { setData?: (d: unknown) => void } | undefined;
      easeTo?: (opts: unknown) => void;
    };
    const src = map.getSource?.("taxi-source");
    src?.setData?.({
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {},
          geometry: {
            type: "Point",
            coordinates: [taxiPose.lng, taxiPose.lat],
          },
        },
      ],
    });
    if (cameraMode === "chase" || cameraMode === "cockpit") {
      map.easeTo?.({
        center: [taxiPose.lng, taxiPose.lat],
        bearing: taxiPose.headingDeg,
        pitch: cameraMode === "cockpit" ? 68 : 55,
        zoom: cameraMode === "cockpit" ? 14.5 : 13.5,
        duration: 120,
      });
    }
  }, [taxiPose, renderMode, cameraMode]);

  const offlineWidth = 880;
  const offlineHeight = 520;
  const coastlinePoints = useMemo(
    () =>
      DAKAR_COASTLINE_GEO.map(([lng, lat]) => {
        const pt = projectGeoToCanvas(lng, lat, offlineWidth, offlineHeight);
        return `${pt.x},${pt.y}`;
      }).join(" "),
    []
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <MapIcon className="h-4 w-4 text-[#19C6D8]" />
            <span className="text-sm font-semibold text-[#EDF3FA]">
              Dakar — Presqu&apos;île du Cap-Vert
            </span>
          </div>

          <button
            type="button"
            onClick={() => selectGraph("graph-d")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
              activeGraph.id === "graph-d"
                ? "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
            }`}
          >
            Réseau Dakar (11 carrefours)
          </button>

          <button
            type="button"
            onClick={() => selectGraph("graph-a")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
              activeGraph.id === "graph-a"
                ? "border-[#19C6D8] bg-[#19C6D8]/15 text-[#19C6D8]"
                : "border-[#293B51] bg-[#111C2E] text-[#94A6BC] hover:text-[#EDF3FA]"
            }`}
          >
            Graphe A sur Dakar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Online MapLibre vs Guaranteed Offline Vector Mode */}
          <div className="flex rounded-lg border border-[#293B51] bg-[#0B1120] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMapLibreError(null);
                setRenderMode("maplibre");
              }}
              className={`rounded-md px-2.5 py-1 font-medium ${
                renderMode === "maplibre"
                  ? "bg-[#19C6D8]/20 text-[#19C6D8]"
                  : "text-[#94A6BC]"
              }`}
            >
              MapLibre GL
            </button>
            <button
              type="button"
              onClick={() => setRenderMode("offline-canvas")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                renderMode === "offline-canvas"
                  ? "bg-[#27C98B]/20 text-[#27C98B]"
                  : "text-[#94A6BC]"
              }`}
            >
              <WifiOff className="h-3 w-3" />
              Carte Hors-Ligne
            </button>
          </div>

          {/* Day / Night toggle */}
          <button
            type="button"
            onClick={() => setDarkMap((d) => !d)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-xs font-medium text-[#EDF3FA]"
          >
            {darkMap ? (
              <>
                <Moon className="h-3.5 w-3.5 text-[#19C6D8]" /> Nuit
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-[#F2B84B]" /> Jour
              </>
            )}
          </button>
        </div>
      </div>

      {mapLibreError && (
        <div className="flex items-center justify-between rounded-xl border border-[#F2B84B]/45 bg-[#F2B84B]/10 px-4 py-2 text-xs text-[#F2B84B]">
          <span>{mapLibreError}</span>
          <span className="font-mono-num text-[11px]">Fallback 100% hors-ligne actif</span>
        </div>
      )}

      {/* Main Split: 75% Map + 25% Controls & Taxi HUD */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
        {/* Map Stage */}
        <div className="relative h-[530px] overflow-hidden rounded-xl border border-[#293B51] bg-[#0B1120]">
          {renderMode === "maplibre" ? (
            <div ref={mapContainerRef} className="h-full w-full" />
          ) : (
            /* Guaranteed Offline Dakar Peninsula Schematic Vector Map */
            <svg
              viewBox={`0 0 ${offlineWidth} ${offlineHeight}`}
              className="h-full w-full"
              style={{
                backgroundColor: darkMap ? "#091322" : "#DCE7F3",
              }}
            >
              {/* Ocean grid */}
              <defs>
                <pattern
                  id="ocean-grid"
                  width="36"
                  height="36"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 36 0 L 0 0 0 36"
                    fill="none"
                    stroke={darkMap ? "#14243A" : "#C5D6E8"}
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width={offlineWidth} height={offlineHeight} fill="url(#ocean-grid)" />

              {/* Ocean labels */}
              <text
                x={90}
                y={455}
                fill={darkMap ? "#29415D" : "#7C97B5"}
                fontSize={13}
                fontWeight={700}
                letterSpacing={3}
              >
                OCÉAN ATLANTIQUE
              </text>

              {/* Dakar Peninsula Polygon */}
              <polygon
                points={coastlinePoints}
                fill={darkMap ? "#132035" : "#F1F5F9"}
                stroke={darkMap ? "#293B51" : "#94A3B8"}
                strokeWidth={2.5}
              />

              {/* Graph Edges */}
              {showGraphLayer &&
                geoGraph.edges.map((edge, idx) => {
                  const u = geoGraph.nodes.find((n) => n.id === edge.source);
                  const v = geoGraph.nodes.find((n) => n.id === edge.target);
                  if (!u?.geo || !v?.geo) return null;
                  const p1 = projectGeoToCanvas(u.geo.lng, u.geo.lat, offlineWidth, offlineHeight);
                  const p2 = projectGeoToCanvas(v.geo.lng, v.geo.lat, offlineWidth, offlineHeight);

                  const pathIds = routeResult?.targetPath ?? [];
                  let onOptimal = false;
                  for (let i = 0; i < pathIds.length - 1; i++) {
                    if (
                      (pathIds[i] === edge.source && pathIds[i + 1] === edge.target) ||
                      (!geoGraph.directed &&
                        pathIds[i] === edge.target &&
                        pathIds[i + 1] === edge.source)
                    ) {
                      onOptimal = true;
                      break;
                    }
                  }

                  const trafficColor =
                    idx % 3 === 0 ? "#27C98B" : idx % 3 === 1 ? "#F2B84B" : "#F05D68";

                  return (
                    <g key={edge.id}>
                      {onOptimal && (
                        <line
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke="#27C98B"
                          strokeWidth={11}
                          strokeOpacity={0.22}
                          strokeLinecap="round"
                        />
                      )}
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={
                          onOptimal
                            ? "#27C98B"
                            : showTraffic
                              ? trafficColor
                              : darkMap
                                ? "#3B5577"
                                : "#64748B"
                        }
                        strokeWidth={onOptimal ? 4.2 : 2.2}
                        strokeLinecap="round"
                      />
                      {/* Weight pill */}
                      <g
                        transform={`translate(${(p1.x + p2.x) / 2}, ${(p1.y + p2.y) / 2})`}
                      >
                        <rect
                          x={-11}
                          y={-8}
                          width={22}
                          height={16}
                          rx={4}
                          fill={darkMap ? "#0B1120" : "#FFFFFF"}
                          stroke={onOptimal ? "#27C98B" : "#293B51"}
                        />
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={onOptimal ? "#27C98B" : darkMap ? "#EDF3FA" : "#0F172A"}
                          fontSize={9.5}
                          fontWeight={700}
                          style={{ fontFamily: "var(--font-mono)" }}
                        >
                          {edge.weight}
                        </text>
                      </g>
                    </g>
                  );
                })}

              {/* Graph Nodes */}
              {showGraphLayer &&
                geoGraph.nodes.map((node) => {
                  if (!node.geo) return null;
                  const pt = projectGeoToCanvas(
                    node.geo.lng,
                    node.geo.lat,
                    offlineWidth,
                    offlineHeight
                  );
                  const isSource = node.id === sourceId;
                  const isTarget = node.id === (targetId ?? geoGraph.defaultTarget);
                  const isOnPath = routeResult?.targetPath?.includes(node.id);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      onClick={() => setSelectedNode(node)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={isSource || isTarget ? 10 : 7.5}
                        fill={
                          isSource
                            ? "#478BFF"
                            : isTarget
                              ? "#27C98B"
                              : isOnPath
                                ? "#19C6D8"
                                : "#172438"
                        }
                        stroke={darkMap ? "#EDF3FA" : "#0F172A"}
                        strokeWidth={2}
                      />
                      {showLabels && (
                        <text
                          y={-14}
                          textAnchor="middle"
                          fill={darkMap ? "#EDF3FA" : "#0F172A"}
                          fontSize={10.5}
                          fontWeight={600}
                        >
                          {node.label}
                        </text>
                      )}
                    </g>
                  );
                })}

              {/* Animated Taxi Marker with Heading & Headlight Cone */}
              {showTaxi && taxiPose && (
                <g
                  transform={`translate(${taxiPose.xNorm * offlineWidth}, ${taxiPose.yNorm * offlineHeight}) rotate(${taxiPose.headingDeg})`}
                >
                  {/* Headlight beam in night mode */}
                  {darkMap && (
                    <polygon
                      points="0,-10 -14,-44 14,-44"
                      fill="#FDE68A"
                      fillOpacity={0.22}
                    />
                  )}
                  {/* Taxi chassis */}
                  <rect
                    x={-8}
                    y={-14}
                    width={16}
                    height={28}
                    rx={4}
                    fill="#F2B84B"
                    stroke="#0B1120"
                    strokeWidth={2}
                  />
                  {/* Windshield */}
                  <rect x={-5.5} y={-7} width={11} height={6} rx={1.5} fill="#0B1120" />
                  {/* Roof sign */}
                  <rect x={-4} y={1} width={8} height={4} rx={1} fill="#EDF3FA" />
                  {/* Taillights */}
                  <circle cx={-5} cy={13} r={1.8} fill="#F05D68" />
                  <circle cx={5} cy={13} r={1.8} fill="#F05D68" />
                </g>
              )}
            </svg>
          )}

          {/* Camera Cockpit HUD Overlay when in subjective mode */}
          {cameraMode === "cockpit" && taxiPose && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-xl border border-[#19C6D8]/50 bg-[#0B1120]/90 px-5 py-2.5 text-center backdrop-blur">
              <div className="font-mono-num text-[10px] uppercase tracking-widest text-[#19C6D8]">
                VUE SUBJECTIVE · TABLEAU DE BORD TAXI
              </div>
              <div className="mt-1 flex items-center gap-4 font-mono-num text-xs text-[#EDF3FA]">
                <span>CAP {Math.round((taxiPose.headingDeg + 360) % 360)}°</span>
                <span>
                  {taxiPose.fromNode} → {taxiPose.toNode}
                </span>
                <span className="text-[#27C98B]">
                  {Math.round(taxiPose.progress * 100)}%
                </span>
              </div>
            </div>
          )}

          {/* Offline Badge */}
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-[#293B51] bg-[#111C2E]/90 px-3 py-1.5 text-[11px] text-[#94A6BC] backdrop-blur">
            <span className="font-semibold text-[#EDF3FA]">
              {renderMode === "maplibre" ? "MapLibre GL JS" : "Carte Vectorielle Locale (Hors-ligne)"}
            </span>{" "}
            · Poids pédagogiques (distincts des distances routières réelles)
          </div>
        </div>

        {/* Right Panel: Route, Taxi Controls, Camera & Layers */}
        <div className="flex flex-col gap-3">
          {/* Route Selection */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <h3 className="mb-3 flex items-center gap-2 font-semibold uppercase tracking-wider text-[#94A6BC]">
              <Navigation className="h-3.5 w-3.5 text-[#27C98B]" />
              Itinéraire calculé ({algorithm === "dijkstra" ? "Dijkstra" : "Bellman-Ford"})
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-[#94A6BC]">Départ</span>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2 py-1.5 font-mono-num text-[#478BFF]"
                >
                  {geoGraph.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id} — {n.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#94A6BC]">Arrivée</span>
                <select
                  value={targetId ?? geoGraph.defaultTarget ?? ""}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full rounded-lg border border-[#293B51] bg-[#111C2E] px-2 py-1.5 font-mono-num text-[#27C98B]"
                >
                  {geoGraph.nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.id} — {n.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-3 rounded-lg border border-[#293B51] bg-[#111C2E] p-3">
              {routeResult?.targetPath ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[#94A6BC]">Coût optimal</span>
                    <span className="font-mono-num text-sm font-bold text-[#27C98B]">
                      {formatDistance(routeResult.targetDistance)} unités
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono-num text-[11px] leading-relaxed text-[#EDF3FA]">
                    {routeResult.targetPath.join(" → ")}
                  </div>
                </>
              ) : (
                <div className="text-[#F05D68]">
                  Aucun chemin optimal disponible pour cette sélection.
                </div>
              )}
            </div>
          </div>

          {/* Taxi Animation Controls */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold uppercase tracking-wider text-[#94A6BC]">
                <Car className="h-3.5 w-3.5 text-[#F2B84B]" />
                Simulation du Taxi
              </span>
              <span className="font-mono-num text-[#F2B84B]">
                {Math.round(taxiProgress * 100)}%
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(taxiProgress * 100)}
              onChange={(e) => {
                setTaxiPlaying(false);
                setTaxiProgress(Number(e.target.value) / 100);
              }}
              className="timeline-slider mb-3 w-full"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pathNodes.length < 2}
                onClick={() => {
                  if (taxiProgress >= 1) setTaxiProgress(0);
                  setTaxiPlaying((p) => !p);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#F2B84B] py-2 font-semibold text-[#0B1120] hover:bg-[#F5C569] disabled:opacity-40"
              >
                {taxiPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause Taxi
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Démarrer le trajet
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTaxiPlaying(false);
                  setTaxiProgress(0);
                }}
                className="rounded-lg border border-[#293B51] bg-[#111C2E] p-2 text-[#EDF3FA]"
                title="Réinitialiser"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {taxiPose && (
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94A6BC]">
                <span>Segment actif :</span>
                <span className="font-mono-num text-[#EDF3FA]">
                  {taxiPose.fromNode} → {taxiPose.toNode}
                </span>
              </div>
            )}
          </div>

          {/* Camera & Layer Toggles */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <div className="mb-2.5 flex items-center gap-2 font-semibold uppercase tracking-wider text-[#94A6BC]">
              <Compass className="h-3.5 w-3.5 text-[#19C6D8]" />
              Caméra &amp; Couches
            </div>

            <div className="mb-3 grid grid-cols-3 gap-1 rounded-lg border border-[#293B51] bg-[#0B1120] p-1">
              {(
                [
                  ["aerial", "Aérienne"],
                  ["chase", "Poursuite"],
                  ["cockpit", "Subjective"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCameraMode(mode)}
                  className={`rounded-md py-1 text-[11px] font-medium ${
                    cameraMode === mode
                      ? "bg-[#19C6D8]/20 text-[#19C6D8]"
                      : "text-[#94A6BC] hover:text-[#EDF3FA]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {[
                { label: "Graphe superposé", val: showGraphLayer, set: setShowGraphLayer },
                { label: "Étiquettes quartiers", val: showLabels, set: setShowLabels },
                { label: "Véhicule Taxi", val: showTaxi, set: setShowTaxi },
                { label: "Trafic simulé (visuel)", val: showTraffic, set: setShowTraffic },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex cursor-pointer items-center justify-between text-[#EDF3FA]"
                >
                  <span className="flex items-center gap-1.5 text-[#94A6BC]">
                    {item.val ? (
                      <Eye className="h-3.5 w-3.5 text-[#19C6D8]" />
                    ) : (
                      <Layers className="h-3.5 w-3.5 text-[#94A6BC]" />
                    )}
                    {item.label}
                  </span>
                  <input
                    type="checkbox"
                    checked={item.val}
                    onChange={(e) => item.set(e.target.checked)}
                    className="accent-[#19C6D8]"
                  />
                </label>
              ))}
            </div>

            {selectedNode && (
              <div className="mt-3 rounded-lg border border-[#19C6D8]/40 bg-[#111C2E] p-2.5 text-[11px]">
                <div className="font-semibold text-[#19C6D8]">
                  Intersection : {selectedNode.label} ({selectedNode.id})
                </div>
                {selectedNode.geo && (
                  <div className="mt-0.5 font-mono-num text-[#94A6BC]">
                    GPS : {selectedNode.geo.lat.toFixed(4)}, {selectedNode.geo.lng.toFixed(4)}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

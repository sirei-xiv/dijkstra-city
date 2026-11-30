"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type maplibregl from "maplibre-gl";
import {
  Building2,
  Car,
  Compass,
  Crosshair,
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
  trailCoords: Array<[number, number]>;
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

function getMapLibreStyle(dark: boolean): string | maplibregl.StyleSpecification {
  if (CARTO_API_KEY) {
    const styleName = dark ? "dark-matter-gl-style" : "voyager-gl-style";
    return `https://basemaps.cartocdn.com/gl/${styleName}/style.json?key=${encodeURIComponent(CARTO_API_KEY)}`;
  }

  return {
    version: 8,
    sources: {
      "carto-raster": {
        type: "raster",
        tiles: dark ? DARK_RASTER_TILES : LIGHT_RASTER_TILES,
        tileSize: 256,
        attribution: "© OpenStreetMap contributors · © CARTO",
      },
    },
    layers: [
      {
        id: "map-background",
        type: "background",
        paint: {
          "background-color": dark ? "#0B1120" : "#E2E8F0",
        },
      },
      {
        id: "carto-raster-tiles",
        type: "raster",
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

function buildTaxiMarkerElement(dark: boolean): HTMLDivElement {
  const wrapper = document.createElement("div");
  wrapper.style.width = "46px";
  wrapper.style.height = "68px";
  wrapper.style.display = "flex";
  wrapper.style.alignItems = "center";
  wrapper.style.justifyContent = "center";
  wrapper.style.pointerEvents = "none";

  const headlight = dark
    ? `<polygon points="23,24 7,-2 39,-2" fill="url(#taxiHeadlight)" />`
    : "";

  wrapper.innerHTML = `
    <svg width="46" height="68" viewBox="0 0 46 68" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
      <defs>
        <linearGradient id="taxiHeadlight" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#FDE68A" stop-opacity="0.52" />
          <stop offset="100%" stop-color="#FDE68A" stop-opacity="0" />
        </linearGradient>
        <filter id="taxiShadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#0B1120" flood-opacity="0.8" />
        </filter>
      </defs>
      ${headlight}
      <g filter="url(#taxiShadow)">
        <rect x="14" y="20" width="18" height="32" rx="5" fill="#F2B84B" stroke="#0B1120" stroke-width="2" />
        <rect x="16.5" y="26" width="13" height="7" rx="2" fill="#0F172A" />
        <rect x="16.5" y="42" width="13" height="4.5" rx="1.5" fill="#0F172A" />
        <rect x="18" y="34.5" width="10" height="5" rx="1.2" fill="#EDF3FA" stroke="#0B1120" stroke-width="1" />
        <circle cx="17.5" cy="21.5" r="1.6" fill="#FEF08A" />
        <circle cx="28.5" cy="21.5" r="1.6" fill="#FEF08A" />
        <circle cx="17.5" cy="50.5" r="1.8" fill="#F05D68" />
        <circle cx="28.5" cy="50.5" r="1.8" fill="#F05D68" />
      </g>
    </svg>
  `;
  return wrapper;
}

export default function CityExplorerPage() {
  const {
    activeGraph,
    algorithm,
    sourceId,
    targetId,
    selectGraph,
    setSourceId,
    setTargetId,
  } = useSimulation();

  const geoGraph = activeGraph;

  const [renderMode, setRenderMode] = useState<MapRenderMode>("maplibre");
  const [mapLibreError, setMapLibreError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [darkMap, setDarkMap] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraMode>("aerial");
  const [showGraphLayer, setShowGraphLayer] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showBuildings, setShowBuildings] = useState(true);
  const [showTraffic, setShowTraffic] = useState(false);
  const [showTaxi, setShowTaxi] = useState(true);

  const [taxiPlaying, setTaxiPlaying] = useState(false);
  const [taxiProgress, setTaxiProgress] = useState(0); // 0..1 across optimal path
  const [taxiSpeed, setTaxiSpeed] = useState<0.5 | 1 | 2>(1);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const taxiMarkerRef = useRef<maplibregl.Marker | null>(null);
  const nodesRef = useRef<GraphNode[]>(geoGraph.nodes);
  nodesRef.current = geoGraph.nodes;

  // Compute optimal path for the active graph using our pure TS engine
  const routeResult = useMemo(() => {
    const resolvedTarget =
      targetId ??
      geoGraph.defaultTarget ??
      geoGraph.nodes[geoGraph.nodes.length - 1]?.id;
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
        const safePrev = Number.isFinite(prev)
          ? Math.min(1, Math.max(0, prev))
          : 0;
        const next = safePrev + dt * 0.14 * taxiSpeed;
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
  }, [taxiPlaying, pathNodes.length, taxiSpeed]);

  // Compute interpolated TaxiPose and progressive trail from taxiProgress
  const taxiPose: TaxiPose | null = useMemo(() => {
    if (pathNodes.length < 2) return null;
    const totalSegments = pathNodes.length - 1;
    const safeProgress = Number.isFinite(taxiProgress)
      ? Math.min(1, Math.max(0, taxiProgress))
      : 0;
    const scaled = Math.min(
      safeProgress * totalSegments,
      totalSegments - 0.0001
    );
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

    const trailCoords: Array<[number, number]> = [];
    for (let i = 0; i <= segIdx; i++) {
      const g = pathNodes[i]?.geo;
      if (g) trailCoords.push([g.lng, g.lat]);
    }
    trailCoords.push([lng, lat]);

    return {
      lat,
      lng,
      xNorm:
        (lng - GEO_BOUNDS.minLng) / (GEO_BOUNDS.maxLng - GEO_BOUNDS.minLng),
      yNorm:
        1 - (lat - GEO_BOUNDS.minLat) / (GEO_BOUNDS.maxLat - GEO_BOUNDS.minLat),
      headingDeg,
      segmentIndex: segIdx,
      fromNode: a.label,
      toNode: b.label,
      progress: safeProgress,
      trailCoords,
    };
  }, [pathNodes, taxiProgress]);

  // Build GeoJSON datasets cleanly whenever graph/path changes
  const geoJsonData = useMemo(() => {
    const edgeFeatures = geoGraph.edges
      .map((e, idx) => {
        const u = geoGraph.nodes.find((n) => n.id === e.source);
        const v = geoGraph.nodes.find((n) => n.id === e.target);
        if (!u?.geo || !v?.geo) return null;
        const trafficColor =
          idx % 3 === 0 ? "#27C98B" : idx % 3 === 1 ? "#F2B84B" : "#F05D68";
        return {
          type: "Feature" as const,
          properties: {
            id: e.id,
            weight: e.weight,
            trafficColor,
          },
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

    const edgeLabelFeatures = geoGraph.edges
      .map((e) => {
        const u = geoGraph.nodes.find((n) => n.id === e.source);
        const v = geoGraph.nodes.find((n) => n.id === e.target);
        if (!u?.geo || !v?.geo) return null;
        return {
          type: "Feature" as const,
          properties: {
            id: e.id,
            weightText: String(e.weight),
          },
          geometry: {
            type: "Point" as const,
            coordinates: [
              (u.geo.lng + v.geo.lng) / 2,
              (u.geo.lat + v.geo.lat) / 2,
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

    return {
      edges: { type: "FeatureCollection" as const, features: edgeFeatures },
      edgeLabels: {
        type: "FeatureCollection" as const,
        features: edgeLabelFeatures,
      },
      optimalPath: {
        type: "FeatureCollection" as const,
        features:
          pathCoords.length >= 2
            ? [
                {
                  type: "Feature" as const,
                  properties: {},
                  geometry: {
                    type: "LineString" as const,
                    coordinates: pathCoords,
                  },
                },
              ]
            : [],
      },
      nodes: { type: "FeatureCollection" as const, features: nodeFeatures },
    };
  }, [geoGraph, pathNodes, sourceId, targetId, routeResult]);

  // 1) Initialize MapLibre ONLY when renderMode or darkMap changes (zero reload on camera/layer/route changes!)
  useEffect(() => {
    if (renderMode !== "maplibre" || !mapContainerRef.current) return;

    let cancelled = false;
    setMapReady(false);

    let mapObj: maplibregl.Map | null = null;
    let markerObj: maplibregl.Marker | null = null;

    (async () => {
      try {
        const ml = (await import("maplibre-gl")).default;
        if (cancelled || !mapContainerRef.current) return;

        const map = new ml.Map({
          container: mapContainerRef.current,
          center: DAKAR_CENTER,
          zoom: 12.3,
          pitch: 45,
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

        map.addControl(
          new ml.NavigationControl({ visualizePitch: true }),
          "top-right"
        );

        mapObj = map;
        mapInstanceRef.current = map;

        let tileErrors = 0;
        map.on("error", () => {
          tileErrors++;
          if (tileErrors >= 3 && !cancelled) {
            setMapLibreError(
              "Tuiles cartographiques inaccessibles (mode hors-ligne activé automatiquement)."
            );
            setRenderMode("offline-canvas");
          }
        });

        map.on("load", () => {
          if (cancelled) return;

          // Subtle 3D extruded buildings when CARTO Vector GL source is available
          if (CARTO_API_KEY) {
            try {
              const styleObj = map.getStyle();
              if (
                styleObj?.sources?.["carto"] &&
                !map.getLayer("dakar-3d-buildings")
              ) {
                map.addLayer({
                  id: "dakar-3d-buildings",
                  type: "fill-extrusion",
                  source: "carto",
                  "source-layer": "building",
                  minzoom: 12.2,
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

          const emptyFc = { type: "FeatureCollection" as const, features: [] };

          map.addSource("graph-edges", { type: "geojson", data: emptyFc });
          map.addSource("graph-edge-labels", { type: "geojson", data: emptyFc });
          map.addSource("optimal-path", { type: "geojson", data: emptyFc });
          map.addSource("taxi-trail", { type: "geojson", data: emptyFc });
          map.addSource("graph-nodes", { type: "geojson", data: emptyFc });

          map.addLayer({
            id: "graph-edges-layer",
            type: "line",
            source: "graph-edges",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#478BFF",
              "line-width": 3,
              "line-opacity": 0.62,
            },
          });

          map.addLayer({
            id: "optimal-path-glow",
            type: "line",
            source: "optimal-path",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#27C98B",
              "line-width": 11,
              "line-opacity": 0.25,
            },
          });

          map.addLayer({
            id: "optimal-path-layer",
            type: "line",
            source: "optimal-path",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#27C98B",
              "line-width": 4.5,
            },
          });

          // Luminous trail behind the taxi
          map.addLayer({
            id: "taxi-trail-layer",
            type: "line",
            source: "taxi-trail",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#F2B84B",
              "line-width": 5,
              "line-opacity": 0.9,
            },
          });

          map.addLayer({
            id: "graph-nodes-layer",
            type: "circle",
            source: "graph-nodes",
            paint: {
              "circle-radius": [
                "case",
                ["any", ["get", "isSource"], ["get", "isTarget"]],
                9,
                7,
              ],
              "circle-color": [
                "case",
                ["get", "isSource"],
                "#478BFF",
                ["get", "isTarget"],
                "#27C98B",
                ["get", "isPath"],
                "#19C6D8",
                "#172438",
              ],
              "circle-stroke-width": 2.2,
              "circle-stroke-color": darkMap ? "#EDF3FA" : "#0F172A",
            },
          });

          // Labels & Edge weights (rendered cleanly when vector glyphs are present)
          if (CARTO_API_KEY) {
            try {
              map.addLayer({
                id: "graph-edges-weights",
                type: "symbol",
                source: "graph-edge-labels",
                layout: {
                  "text-field": ["get", "weightText"],
                  "text-size": 11,
                  "text-allow-overlap": true,
                  "text-ignore-placement": true,
                },
                paint: {
                  "text-color": darkMap ? "#EDF3FA" : "#0F172A",
                  "text-halo-color": darkMap ? "#0B1120" : "#FFFFFF",
                  "text-halo-width": 2,
                },
              });

              map.addLayer({
                id: "graph-nodes-labels",
                type: "symbol",
                source: "graph-nodes",
                layout: {
                  "text-field": ["get", "label"],
                  "text-size": 11.5,
                  "text-offset": [0, -1.45],
                  "text-anchor": "bottom",
                },
                paint: {
                  "text-color": darkMap ? "#EDF3FA" : "#0F172A",
                  "text-halo-color": darkMap ? "#0B1120" : "#FFFFFF",
                  "text-halo-width": 2,
                },
              });
            } catch {
              // Skip text layers if style has no glyphs URL
            }
          }

          // Interactive node click & hover cursor
          map.on("click", "graph-nodes-layer", (ev) => {
            const feat = ev.features?.[0];
            const nodeId = feat?.properties?.id;
            if (typeof nodeId === "string") {
              const found = nodesRef.current.find((n) => n.id === nodeId);
              if (found) setSelectedNode(found);
            }
          });
          map.on("mouseenter", "graph-nodes-layer", () => {
            map.getCanvas().style.cursor = "pointer";
          });
          map.on("mouseleave", "graph-nodes-layer", () => {
            map.getCanvas().style.cursor = "";
          });

          // Custom oriented Dakar Taxi Marker
          const taxiEl = buildTaxiMarkerElement(darkMap);
          markerObj = new ml.Marker({
            element: taxiEl,
            rotationAlignment: "map",
            pitchAlignment: "map",
          })
            .setLngLat(DAKAR_CENTER)
            .addTo(map);
          taxiMarkerRef.current = markerObj;

          setMapReady(true);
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
      markerObj?.remove();
      taxiMarkerRef.current = null;
      mapObj?.remove();
      mapInstanceRef.current = null;
      setMapReady(false);
    };
  }, [renderMode, darkMap]);

  // 2) Update GeoJSON sources live without re-creating the map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map || renderMode !== "maplibre") return;

    const setSourceData = (id: string, data: GeoJSON.GeoJSON) => {
      const src = map.getSource(id) as maplibregl.GeoJSONSource | undefined;
      src?.setData(data);
    };

    setSourceData("graph-edges", geoJsonData.edges);
    setSourceData("graph-edge-labels", geoJsonData.edgeLabels);
    setSourceData("optimal-path", geoJsonData.optimalPath);
    setSourceData("graph-nodes", geoJsonData.nodes);
  }, [mapReady, renderMode, geoJsonData]);

  // 3) Toggle layer visibility & traffic colors instantaneously without reload
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!mapReady || !map || renderMode !== "maplibre") return;

    const setVis = (layerId: string, visible: boolean) => {
      if (map.getLayer(layerId)) {
        map.setLayoutProperty(
          layerId,
          "visibility",
          visible ? "visible" : "none"
        );
      }
    };

    setVis("graph-edges-layer", showGraphLayer);
    setVis("graph-nodes-layer", showGraphLayer);
    setVis("optimal-path-glow", showGraphLayer);
    setVis("optimal-path-layer", showGraphLayer);
    setVis("graph-edges-weights", showGraphLayer && showLabels);
    setVis("graph-nodes-labels", showGraphLayer && showLabels);
    setVis("dakar-3d-buildings", showBuildings);
    setVis("taxi-trail-layer", showTaxi);

    if (map.getLayer("graph-edges-layer")) {
      map.setPaintProperty(
        "graph-edges-layer",
        "line-color",
        showTraffic ? ["get", "trafficColor"] : "#478BFF"
      );
      map.setPaintProperty(
        "graph-edges-layer",
        "line-width",
        showTraffic ? 3.8 : 2.8
      );
    }

    const markerEl = taxiMarkerRef.current?.getElement();
    if (markerEl) {
      markerEl.style.display = showTaxi && taxiPose ? "flex" : "none";
    }
  }, [
    mapReady,
    renderMode,
    showGraphLayer,
    showLabels,
    showBuildings,
    showTraffic,
    showTaxi,
    taxiPose,
  ]);

  // 4) Smooth Camera mode transitions when switching aerial / chase / cockpit
  const handleCameraModeChange = useCallback(
    (mode: CameraMode) => {
      setCameraMode(mode);
      const map = mapInstanceRef.current;
      if (!map || !mapReady || renderMode !== "maplibre") return;

      if (mode === "aerial") {
        map.easeTo({
          center: DAKAR_CENTER,
          zoom: 12.3,
          pitch: 45,
          bearing: -15,
          duration: 650,
        });
      } else if (taxiPose) {
        map.easeTo({
          center: [taxiPose.lng, taxiPose.lat],
          bearing: taxiPose.headingDeg,
          pitch: mode === "cockpit" ? 68 : 56,
          zoom: mode === "cockpit" ? 14.8 : 13.8,
          duration: 650,
        });
      }
    },
    [mapReady, renderMode, taxiPose]
  );

  const handleRecenter = useCallback(() => {
    setCameraMode("aerial");
    const map = mapInstanceRef.current;
    if (map && mapReady && renderMode === "maplibre") {
      map.flyTo({
        center: DAKAR_CENTER,
        zoom: 12.3,
        pitch: 45,
        bearing: -15,
        duration: 700,
      });
    }
  }, [mapReady, renderMode]);

  // 5) Update oriented Taxi Marker & luminous trail live at 60 FPS
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = taxiMarkerRef.current;
    if (!mapReady || !map || renderMode !== "maplibre") return;

    const trailSrc = map.getSource("taxi-trail") as
      | maplibregl.GeoJSONSource
      | undefined;

    if (!taxiPose) {
      trailSrc?.setData({ type: "FeatureCollection", features: [] });
      if (marker) marker.getElement().style.display = "none";
      return;
    }

    if (marker) {
      marker.getElement().style.display = showTaxi ? "flex" : "none";
      marker.setLngLat([taxiPose.lng, taxiPose.lat]);
      marker.setRotation(taxiPose.headingDeg);
    }

    trailSrc?.setData({
      type: "FeatureCollection",
      features:
        taxiPose.trailCoords.length >= 2
          ? [
              {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "LineString",
                  coordinates: taxiPose.trailCoords,
                },
              },
            ]
          : [],
    });

    if (cameraMode === "chase" || cameraMode === "cockpit") {
      map.easeTo({
        center: [taxiPose.lng, taxiPose.lat],
        bearing: taxiPose.headingDeg,
        pitch: cameraMode === "cockpit" ? 68 : 56,
        zoom: cameraMode === "cockpit" ? 14.8 : 13.8,
        duration: 90,
      });
    }
  }, [mapReady, taxiPose, renderMode, cameraMode, showTaxi]);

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

  const offlineTrailPoints = useMemo(() => {
    if (!taxiPose || taxiPose.trailCoords.length < 2) return "";
    return taxiPose.trailCoords
      .map(([lng, lat]) => {
        const pt = projectGeoToCanvas(lng, lat, offlineWidth, offlineHeight);
        return `${pt.x},${pt.y}`;
      })
      .join(" ");
  }, [taxiPose]);

  return (
    <div className="flex flex-col gap-4">
      {/* Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#293B51] bg-[#172438] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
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
          {/* Recenter Button */}
          {renderMode === "maplibre" && (
            <button
              type="button"
              onClick={handleRecenter}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#293B51] bg-[#111C2E] px-2.5 py-1.5 text-xs font-medium text-[#EDF3FA] hover:border-[#19C6D8]"
              title="Recentrer sur Dakar"
            >
              <Crosshair className="h-3.5 w-3.5 text-[#19C6D8]" />
              Recentrer
            </button>
          )}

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
              MapLibre 3D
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
          <span className="font-mono-num text-[11px]">
            Fallback 100% hors-ligne actif
          </span>
        </div>
      )}

      {/* Main Split: 75% Map + 25% Controls & Taxi HUD */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_325px]">
        {/* Map Stage */}
        <div className="relative h-[540px] overflow-hidden rounded-xl border border-[#293B51] bg-[#0B1120]">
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
              <rect
                width={offlineWidth}
                height={offlineHeight}
                fill="url(#ocean-grid)"
              />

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
                  const p1 = projectGeoToCanvas(
                    u.geo.lng,
                    u.geo.lat,
                    offlineWidth,
                    offlineHeight
                  );
                  const p2 = projectGeoToCanvas(
                    v.geo.lng,
                    v.geo.lat,
                    offlineWidth,
                    offlineHeight
                  );

                  const pathIds = routeResult?.targetPath ?? [];
                  let onOptimal = false;
                  for (let i = 0; i < pathIds.length - 1; i++) {
                    if (
                      (pathIds[i] === edge.source &&
                        pathIds[i + 1] === edge.target) ||
                      (!geoGraph.directed &&
                        pathIds[i] === edge.target &&
                        pathIds[i + 1] === edge.source)
                    ) {
                      onOptimal = true;
                      break;
                    }
                  }

                  const trafficColor =
                    idx % 3 === 0
                      ? "#27C98B"
                      : idx % 3 === 1
                        ? "#F2B84B"
                        : "#F05D68";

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
                      {showLabels && (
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
                            fill={
                              onOptimal
                                ? "#27C98B"
                                : darkMap
                                  ? "#EDF3FA"
                                  : "#0F172A"
                            }
                            fontSize={9.5}
                            fontWeight={700}
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            {edge.weight}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

              {/* Progressive Taxi Trail on Offline Map */}
              {showTaxi && offlineTrailPoints && (
                <polyline
                  points={offlineTrailPoints}
                  fill="none"
                  stroke="#F2B84B"
                  strokeWidth={4.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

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
                  const isTarget =
                    node.id === (targetId ?? geoGraph.defaultTarget);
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
                  {darkMap && (
                    <polygon
                      points="0,-10 -14,-44 14,-44"
                      fill="#FDE68A"
                      fillOpacity={0.24}
                    />
                  )}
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
                  <rect
                    x={-5.5}
                    y={-7}
                    width={11}
                    height={6}
                    rx={1.5}
                    fill="#0B1120"
                  />
                  <rect
                    x={-4}
                    y={1}
                    width={8}
                    height={4}
                    rx={1}
                    fill="#EDF3FA"
                  />
                  <circle cx={-5} cy={13} r={1.8} fill="#F05D68" />
                  <circle cx={5} cy={13} r={1.8} fill="#F05D68" />
                </g>
              )}
            </svg>
          )}

          {/* Camera Cockpit HUD Overlay when in subjective mode */}
          {cameraMode === "cockpit" && taxiPose && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-xl border border-[#19C6D8]/50 bg-[#0B1120]/90 px-5 py-2.5 text-center shadow-xl backdrop-blur">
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

          {/* Top-Left Context Badge */}
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-[#293B51] bg-[#111C2E]/90 px-3 py-1.5 text-[11px] text-[#94A6BC] backdrop-blur">
            <span className="font-semibold text-[#EDF3FA]">
              {renderMode === "maplibre"
                ? CARTO_API_KEY
                  ? "MapLibre GL 3D · CARTO Vector"
                  : "MapLibre GL · Raster"
                : "Carte Vectorielle Locale (Hors-ligne)"}
            </span>{" "}
            · Poids pédagogiques
          </div>

          {/* Bottom-Left Compact Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#293B51] bg-[#111C2E]/90 px-3 py-1.5 text-[10.5px] text-[#94A6BC] backdrop-blur">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#478BFF]" />
              Source
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#27C98B]" />
              Chemin optimal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F2B84B]" />
              Taxi &amp; Trajet parcouru
            </span>
          </div>
        </div>

        {/* Right Panel: Route, Taxi Controls, Camera & Layers */}
        <div className="flex flex-col gap-3">
          {/* Route Selection */}
          <div className="rounded-xl border border-[#293B51] bg-[#172438] p-4 text-xs">
            <h3 className="mb-3 flex items-center gap-2 font-semibold uppercase tracking-wider text-[#94A6BC]">
              <Navigation className="h-3.5 w-3.5 text-[#27C98B]" />
              Itinéraire calculé (
              {algorithm === "dijkstra" ? "Dijkstra" : "Bellman-Ford"})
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
              <div className="flex items-center gap-1.5">
                {([0.5, 1, 2] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTaxiSpeed(s)}
                    className={`rounded px-1.5 py-0.5 font-mono-num text-[10px] ${
                      taxiSpeed === s
                        ? "bg-[#F2B84B]/20 text-[#F2B84B]"
                        : "text-[#94A6BC] hover:text-[#EDF3FA]"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
                <span className="ml-1 font-mono-num font-semibold text-[#F2B84B]">
                  {Math.round(taxiProgress * 100)}%
                </span>
              </div>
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
                  onClick={() => handleCameraModeChange(mode)}
                  className={`rounded-md py-1 text-[11px] font-medium transition ${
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
                {
                  label: "Graphe superposé",
                  val: showGraphLayer,
                  set: setShowGraphLayer,
                  icon: showGraphLayer ? Eye : Layers,
                },
                {
                  label: "Étiquettes & poids",
                  val: showLabels,
                  set: setShowLabels,
                  icon: showLabels ? Eye : Layers,
                },
                {
                  label: "Bâtiments 3D (CARTO)",
                  val: showBuildings,
                  set: setShowBuildings,
                  icon: Building2,
                },
                {
                  label: "Véhicule Taxi & traînée",
                  val: showTaxi,
                  set: setShowTaxi,
                  icon: Car,
                },
                {
                  label: "Trafic simulé (visuel)",
                  val: showTraffic,
                  set: setShowTraffic,
                  icon: Layers,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <label
                    key={item.label}
                    className="flex cursor-pointer items-center justify-between text-[#EDF3FA]"
                  >
                    <span className="flex items-center gap-1.5 text-[#94A6BC]">
                      <Icon
                        className={`h-3.5 w-3.5 ${item.val ? "text-[#19C6D8]" : "text-[#94A6BC]"}`}
                      />
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={item.val}
                      onChange={(e) => item.set(e.target.checked)}
                      className="accent-[#19C6D8]"
                    />
                  </label>
                );
              })}
            </div>

            {selectedNode && (
              <div className="mt-3 rounded-lg border border-[#19C6D8]/40 bg-[#111C2E] p-2.5 text-[11px]">
                <div className="font-semibold text-[#19C6D8]">
                  {selectedNode.label} ({selectedNode.id})
                </div>
                <div className="mt-0.5 flex items-center justify-between font-mono-num text-[#EDF3FA]">
                  <span>Distance optimale :</span>
                  <strong className="text-[#27C98B]">
                    {formatDistance(routeResult?.distances[selectedNode.id])}
                  </strong>
                </div>
                {selectedNode.geo && (
                  <div className="mt-0.5 font-mono-num text-[#94A6BC]">
                    GPS : {selectedNode.geo.lat.toFixed(4)},{" "}
                    {selectedNode.geo.lng.toFixed(4)}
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

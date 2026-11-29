import type { AlgorithmEventType, NodeStatus } from "@/engine/types";

export function formatDistance(value: number | undefined | null): string {
  if (value === undefined || value === null) return "—";
  if (value === Infinity) return "∞";
  if (value === -Infinity) return "-∞";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function getNodeStatusLabel(status: NodeStatus): string {
  switch (status) {
    case "source":
      return "Source";
    case "current":
      return "En cours";
    case "discovered":
      return "Découvert";
    case "settled":
      return "Traité";
    case "path":
      return "Chemin optimal";
    case "negative-cycle":
      return "Cycle négatif (-∞)";
    case "unvisited":
    default:
      return "Non découvert";
  }
}

export function getNodeStatusColor(status: NodeStatus): {
  fill: string;
  stroke: string;
  text: string;
  badgeBg: string;
} {
  switch (status) {
    case "source":
      return {
        fill: "#478BFF",
        stroke: "#93C5FD",
        text: "#478BFF",
        badgeBg: "rgba(71, 139, 255, 0.16)",
      };
    case "current":
      return {
        fill: "#F2B84B",
        stroke: "#FDE68A",
        text: "#F2B84B",
        badgeBg: "rgba(242, 184, 75, 0.18)",
      };
    case "discovered":
      return {
        fill: "#19C6D8",
        stroke: "#67E8F9",
        text: "#19C6D8",
        badgeBg: "rgba(25, 198, 216, 0.16)",
      };
    case "settled":
      return {
        fill: "#2A4365",
        stroke: "#478BFF",
        text: "#93C5FD",
        badgeBg: "rgba(71, 139, 255, 0.12)",
      };
    case "path":
      return {
        fill: "#27C98B",
        stroke: "#6EE7B7",
        text: "#27C98B",
        badgeBg: "rgba(39, 201, 139, 0.18)",
      };
    case "negative-cycle":
      return {
        fill: "#F05D68",
        stroke: "#FCA5A5",
        text: "#F05D68",
        badgeBg: "rgba(240, 93, 104, 0.18)",
      };
    case "unvisited":
    default:
      return {
        fill: "#172438",
        stroke: "#475569",
        text: "#94A6BC",
        badgeBg: "rgba(148, 166, 188, 0.12)",
      };
  }
}

export function getEventTypeBadge(type: AlgorithmEventType): {
  label: string;
  color: string;
  bg: string;
} {
  switch (type) {
    case "INIT":
      return { label: "INIT", color: "#478BFF", bg: "rgba(71,139,255,0.16)" };
    case "NEGATIVE_WEIGHT_WARNING":
      return { label: "ALERTE", color: "#F05D68", bg: "rgba(240,93,104,0.18)" };
    case "HEAP_OPERATION":
      return { label: "TAS", color: "#19C6D8", bg: "rgba(25,198,216,0.16)" };
    case "NODE_EXTRACT":
      return { label: "EXTRAIT", color: "#F2B84B", bg: "rgba(242,184,75,0.18)" };
    case "EDGE_EXAMINE":
      return { label: "EXAMEN", color: "#94A6BC", bg: "rgba(148,166,188,0.14)" };
    case "RELAX_SUCCESS":
      return { label: "RELAX +", color: "#27C98B", bg: "rgba(39,201,139,0.18)" };
    case "RELAX_FAIL":
      return { label: "INCHANGÉ", color: "#94A6BC", bg: "rgba(148,166,188,0.12)" };
    case "RELAX_SKIPPED_SETTLED":
      return { label: "IGNORÉ !", color: "#F05D68", bg: "rgba(240,93,104,0.18)" };
    case "NODE_SETTLED":
      return { label: "TRAITÉ", color: "#478BFF", bg: "rgba(71,139,255,0.16)" };
    case "PASS_START":
    case "PASS_END":
      return { label: "PASSE", color: "#A78BFA", bg: "rgba(167,139,250,0.18)" };
    case "EARLY_STOP":
      return { label: "CONVERGÉ", color: "#27C98B", bg: "rgba(39,201,139,0.18)" };
    case "NEGATIVE_CYCLE_CHECK":
      return { label: "VÉRIF |V|", color: "#F2B84B", bg: "rgba(242,184,75,0.18)" };
    case "NEGATIVE_CYCLE_DETECTED":
      return { label: "CYCLE -∞", color: "#F05D68", bg: "rgba(240,93,104,0.22)" };
    case "PATH_RECONSTRUCTED":
      return { label: "CHEMIN", color: "#27C98B", bg: "rgba(39,201,139,0.2)" };
    case "COMPLETE":
      return { label: "TERMINÉ", color: "#27C98B", bg: "rgba(39,201,139,0.18)" };
  }
}

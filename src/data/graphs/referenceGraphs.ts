import type { Graph } from "@/engine/types";

/**
 * Graphe A — Référence Dijkstra (orienté pondéré positif)
 * Distances optimales exactes depuis "a" :
 * a: 0 (a)
 * b: 5 (a → b)
 * c: 2 (a → c)
 * d: 5 (a → c → d)
 * e: 7 (a → c → d → f → e)
 * f: 6 (a → c → d → f)
 * g: 9 (a → c → d → f → e → g)
 */
export const GRAPH_A: Graph = {
  id: "graph-a",
  name: "Graphe A — Référence Dijkstra",
  description:
    "Graphe orienté pondéré positif de référence (7 sommets, 12 arêtes) pour valider l'algorithme de Dijkstra et les opérations du tas binaire minimum.",
  directed: true,
  defaultSource: "a",
  defaultTarget: "g",
  category: "reference",
  tags: ["Dijkstra", "Poids positifs", "Tas binaire", "Sujet UADB"],
  updatedAt: "2026-11-29",
  nodes: [
    {
      id: "a",
      label: "a",
      x: 90,
      y: 230,
      district: "Plateau",
      geo: { lat: 14.6697, lng: -17.431 },
    },
    {
      id: "b",
      label: "b",
      x: 245,
      y: 110,
      district: "Médina",
      geo: { lat: 14.6815, lng: -17.4545 },
    },
    {
      id: "c",
      label: "c",
      x: 245,
      y: 350,
      district: "Point E",
      geo: { lat: 14.698, lng: -17.458 },
    },
    {
      id: "d",
      label: "d",
      x: 425,
      y: 230,
      district: "Fann",
      geo: { lat: 14.691, lng: -17.466 },
    },
    {
      id: "e",
      label: "e",
      x: 590,
      y: 120,
      district: "Ouakam",
      geo: { lat: 14.721, lng: -17.488 },
    },
    {
      id: "f",
      label: "f",
      x: 590,
      y: 345,
      district: "Almadies",
      geo: { lat: 14.7455, lng: -17.515 },
    },
    {
      id: "g",
      label: "g",
      x: 755,
      y: 230,
      district: "Yoff",
      geo: { lat: 14.756, lng: -17.486 },
    },
  ],
  edges: [
    { id: "ga-ab", source: "a", target: "b", weight: 5, directed: true, roadName: "Av. Léopold Sédar Senghor" },
    { id: "ga-ac", source: "a", target: "c", weight: 2, directed: true, roadName: "Corniche Ouest" },
    { id: "ga-bd", source: "b", target: "d", weight: 2, directed: true, roadName: "Av. Cheikh Anta Diop" },
    { id: "ga-be", source: "b", target: "e", weight: 4, directed: true, roadName: "Route de Ouakam" },
    { id: "ga-cb", source: "c", target: "b", weight: 4, directed: true, roadName: "Rue Aimé Césaire" },
    { id: "ga-cd", source: "c", target: "d", weight: 3, directed: true, roadName: "Bd Canal IV" },
    { id: "ga-cf", source: "c", target: "f", weight: 8, directed: true, roadName: "Corniche Almadies" },
    { id: "ga-de", source: "d", target: "e", weight: 4, directed: true, roadName: "Av. Birago Diop" },
    { id: "ga-df", source: "d", target: "f", weight: 1, directed: true, roadName: "Route des Mamelles" },
    { id: "ga-fe", source: "f", target: "e", weight: 1, directed: true, roadName: "Corniche Ouakam" },
    { id: "ga-fg", source: "f", target: "g", weight: 5, directed: true, roadName: "Route de Ngor" },
    { id: "ga-eg", source: "e", target: "g", weight: 2, directed: true, roadName: "Route de l'Aéroport" },
  ],
};

/**
 * Graphe B — Référence Bellman-Ford & Limites de Dijkstra (poids négatifs)
 * Distances optimales exactes depuis "0" :
 * 0: 0 (0)
 * 1: 4 (0 → 2 → 1)
 * 2: 7 (0 → 2)
 * 3: 5 (0 → 2 → 3)
 */
export const GRAPH_B: Graph = {
  id: "graph-b",
  name: "Graphe B — Poids Négatifs (Bellman-Ford)",
  description:
    "Graphe orienté contenant des arcs négatifs (4 sommets, 5 arêtes). Met en évidence l'échec glouton de Dijkstra et la résolution exacte par Bellman-Ford.",
  directed: true,
  defaultSource: "0",
  defaultTarget: "1",
  category: "reference",
  tags: ["Bellman-Ford", "Poids négatifs", "Limite Dijkstra", "Sujet UADB"],
  updatedAt: "2026-11-29",
  nodes: [
    {
      id: "0",
      label: "0",
      x: 140,
      y: 230,
      district: "Plateau",
      geo: { lat: 14.6697, lng: -17.431 },
    },
    {
      id: "1",
      label: "1",
      x: 420,
      y: 110,
      district: "Sandaga",
      geo: { lat: 14.6755, lng: -17.4425 },
    },
    {
      id: "2",
      label: "2",
      x: 420,
      y: 350,
      district: "Fann",
      geo: { lat: 14.691, lng: -17.466 },
    },
    {
      id: "3",
      label: "3",
      x: 700,
      y: 230,
      district: "Point E",
      geo: { lat: 14.698, lng: -17.458 },
    },
  ],
  edges: [
    { id: "gb-01", source: "0", target: "1", weight: 5, directed: true, roadName: "Axe Direct 0→1" },
    { id: "gb-02", source: "0", target: "2", weight: 7, directed: true, roadName: "Axe Corniche 0→2" },
    { id: "gb-21", source: "2", target: "1", weight: -3, directed: true, roadName: "Arc Négatif 2→1" },
    { id: "gb-23", source: "2", target: "3", weight: -2, directed: true, roadName: "Arc Négatif 2→3" },
    { id: "gb-13", source: "1", target: "3", weight: 2, directed: true, roadName: "Liaison 1→3" },
  ],
};

/**
 * Graphe C — Cycle Négatif Accessible
 * Cycle A → B → C → A de poids total 2 + (-6) + 1 = -3 < 0
 */
export const GRAPH_C: Graph = {
  id: "graph-c",
  name: "Graphe C — Cycle Négatif Accessible",
  description:
    "Graphe orienté contenant un cycle absorbant (A → B → C → A de somme -3) accessible depuis S, pour démontrer la détection à la |V|-ième passe de Bellman-Ford.",
  directed: true,
  defaultSource: "S",
  defaultTarget: "D",
  category: "reference",
  tags: ["Cycle négatif", "Bellman-Ford", "Détection -∞"],
  updatedAt: "2026-11-29",
  nodes: [
    { id: "S", label: "S", x: 110, y: 230, district: "Départ", geo: { lat: 14.671, lng: -17.434 } },
    { id: "A", label: "A", x: 300, y: 230, district: "Nœud A", geo: { lat: 14.682, lng: -17.448 } },
    { id: "B", label: "B", x: 500, y: 115, district: "Nœud B", geo: { lat: 14.695, lng: -17.457 } },
    { id: "C", label: "C", x: 500, y: 345, district: "Nœud C", geo: { lat: 14.688, lng: -17.468 } },
    { id: "D", label: "D", x: 720, y: 115, district: "Destination", geo: { lat: 14.712, lng: -17.475 } },
  ],
  edges: [
    { id: "gc-sa", source: "S", target: "A", weight: 4, directed: true, roadName: "Entrée S→A" },
    { id: "gc-ab", source: "A", target: "B", weight: 2, directed: true, roadName: "Cycle A→B" },
    { id: "gc-bc", source: "B", target: "C", weight: -6, directed: true, roadName: "Cycle B→C (-6)" },
    { id: "gc-ca", source: "C", target: "A", weight: 1, directed: true, roadName: "Cycle C→A" },
    { id: "gc-bd", source: "B", target: "D", weight: 3, directed: true, roadName: "Sortie B→D" },
  ],
};

/**
 * Graphe D — Dakar Urban Network (11 intersections majeures de Dakar)
 * Coordonnées GPS réelles autour de la presqu'île du Cap-Vert (Dakar)
 */
export const GRAPH_D: Graph = {
  id: "graph-d",
  name: "Graphe D — Réseau Urbain Dakar",
  description:
    "Réseau routier pédagogique de 11 intersections majeures de Dakar (Plateau → Almadies) avec coordonnées GPS réelles pour la simulation City Explorer.",
  directed: false,
  defaultSource: "IND",
  defaultTarget: "ALM",
  category: "urban",
  tags: ["Dakar", "City Explorer", "Simulation Taxi", "11 Intersections"],
  updatedAt: "2026-11-29",
  nodes: [
    {
      id: "IND",
      label: "Place Indépendance",
      x: 720,
      y: 400,
      district: "Plateau",
      geo: { lat: 14.6697, lng: -17.431 },
    },
    {
      id: "SAN",
      label: "Sandaga",
      x: 615,
      y: 380,
      district: "Plateau",
      geo: { lat: 14.6725, lng: -17.4418 },
    },
    {
      id: "CEN",
      label: "Centenaire",
      x: 565,
      y: 315,
      district: "Centenaire",
      geo: { lat: 14.682, lng: -17.4465 },
    },
    {
      id: "MED",
      label: "Médina",
      x: 490,
      y: 325,
      district: "Médina",
      geo: { lat: 14.6815, lng: -17.4545 },
    },
    {
      id: "UCA",
      label: "UCAD / Fann",
      x: 390,
      y: 280,
      district: "Fann",
      geo: { lat: 14.691, lng: -17.466 },
    },
    {
      id: "PTE",
      label: "Point E",
      x: 460,
      y: 235,
      district: "Point E",
      geo: { lat: 14.698, lng: -17.458 },
    },
    {
      id: "SAC",
      label: "Sacré-Cœur",
      x: 415,
      y: 165,
      district: "Sacré-Cœur",
      geo: { lat: 14.7135, lng: -17.4645 },
    },
    {
      id: "VDN",
      label: "Échangeur VDN",
      x: 325,
      y: 155,
      district: "Mermoz-VDN",
      geo: { lat: 14.718, lng: -17.4755 },
    },
    {
      id: "LIB",
      label: "Liberté 6",
      x: 455,
      y: 100,
      district: "Liberté 6",
      geo: { lat: 14.725, lng: -17.461 },
    },
    {
      id: "MAM",
      label: "Mamelles",
      x: 195,
      y: 135,
      district: "Ouakam",
      geo: { lat: 14.7245, lng: -17.499 },
    },
    {
      id: "ALM",
      label: "Almadies",
      x: 95,
      y: 75,
      district: "Almadies",
      geo: { lat: 14.7455, lng: -17.515 },
    },
  ],
  edges: [
    { id: "gd-ind-san", source: "IND", target: "SAN", weight: 3, roadName: "Av. Georges Pompidou" },
    { id: "gd-ind-cen", source: "IND", target: "CEN", weight: 6, roadName: "Bd de la République" },
    { id: "gd-san-cen", source: "SAN", target: "CEN", weight: 4, roadName: "Av. Blaise Diagne" },
    { id: "gd-san-med", source: "SAN", target: "MED", weight: 5, roadName: "Av. Blaise Diagne Ouest" },
    { id: "gd-cen-med", source: "CEN", target: "MED", weight: 3, roadName: "Bd du Général de Gaulle" },
    { id: "gd-cen-pte", source: "CEN", target: "PTE", weight: 6, roadName: "Bd Dial Diop" },
    { id: "gd-med-uca", source: "MED", target: "UCA", weight: 5, roadName: "Av. Cheikh Anta Diop" },
    { id: "gd-med-pte", source: "MED", target: "PTE", weight: 4, roadName: "Rue Aimé Césaire" },
    { id: "gd-uca-pte", source: "UCA", target: "PTE", weight: 3, roadName: "Av. Birago Diop" },
    { id: "gd-uca-vdn", source: "UCA", target: "VDN", weight: 7, roadName: "Corniche Ouest / Mermoz" },
    { id: "gd-pte-sac", source: "PTE", target: "SAC", weight: 5, roadName: "Av. Bourguiba" },
    { id: "gd-sac-vdn", source: "SAC", target: "VDN", weight: 4, roadName: "Voie de Dégagement Nord" },
    { id: "gd-sac-lib", source: "SAC", target: "LIB", weight: 4, roadName: "Bd du Président Habib Bourguiba" },
    { id: "gd-lib-vdn", source: "LIB", target: "VDN", weight: 5, roadName: "Bretelle VDN Liberté 6" },
    { id: "gd-vdn-mam", source: "VDN", target: "MAM", weight: 6, roadName: "Route de Ouakam" },
    { id: "gd-uca-mam", source: "UCA", target: "MAM", weight: 12, roadName: "Corniche Ouest Express" },
    { id: "gd-mam-alm", source: "MAM", target: "ALM", weight: 5, roadName: "Route des Almadies" },
    { id: "gd-vdn-alm", source: "VDN", target: "ALM", weight: 13, roadName: "Route de Ngor / VDN" },
  ],
};

export const REFERENCE_GRAPHS: Graph[] = [GRAPH_A, GRAPH_B, GRAPH_C, GRAPH_D];

export function getReferenceGraphById(id: string): Graph | undefined {
  return REFERENCE_GRAPHS.find((g) => g.id === id);
}

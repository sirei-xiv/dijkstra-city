import type { AlgorithmType } from "@/engine/types";

export interface DefenseScenario {
  id: "S1" | "S2" | "S3" | "S4" | "S5";
  code: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  graphId: string;
  algorithm: AlgorithmType;
  sourceId: string;
  targetId?: string;
  forceRunOnNegative?: boolean;
  mode: "single" | "comparison";
  objective: string;
  expectedSummary: string;
  keyTalkingPoints: string[];
}

export const DEFENSE_SCENARIOS: DefenseScenario[] = [
  {
    id: "S1",
    code: "S1",
    title: "Dijkstra sur Graphe A (Nominal + Tas binaire)",
    subtitle: "Validation scientifique et visualisation temps réel du Min-Heap",
    durationLabel: "3 min",
    graphId: "graph-a",
    algorithm: "dijkstra",
    sourceId: "a",
    targetId: "g",
    mode: "single",
    objective:
      "Démontrer le fonctionnement nominal de Dijkstra avec notre tas binaire minimum manuel sur un graphe orienté à poids positifs.",
    expectedSummary:
      "Distances exactes : a=0, b=5, c=2, d=5, f=6, e=7, g=9. Chemin optimal vers g : a → c → d → f → e → g.",
    keyTalkingPoints: [
      "Extraction gloutonne du sommet minimal depuis la racine du tas binaire.",
      "Déclenchement de DecreaseKey + HeapifyUp lorsque f → e abaisse d(e) de 9 à 7.",
      "Complexité théorique O((V + E) log V) grâce au tas binaire manuel.",
    ],
  },
  {
    id: "S2",
    code: "S2",
    title: "Limites de Dijkstra sur Graphe B",
    subtitle: "Alerte poids négatifs + démonstration concrète de l'erreur gloutonne",
    durationLabel: "2 min",
    graphId: "graph-b",
    algorithm: "dijkstra",
    sourceId: "0",
    targetId: "1",
    forceRunOnNegative: true,
    mode: "single",
    objective:
      "Prouver expérimentalement pourquoi Dijkstra échoue en présence d'arcs à poids négatifs (2 → 1 de poids -3).",
    expectedSummary:
      "Dijkstra fige définitivement le sommet 1 à distance 5 avant d'explorer 2 (distance 7) et ignore 2 → 1 (-3) qui donnait 4.",
    keyTalkingPoints: [
      "Déclenchement immédiat de l'alerte NEGATIVE_WEIGHT_WARNING.",
      "En mode pédagogique forcé, le sommet 1 est extrait et verrouillé trop tôt.",
      "L'hypothèse gloutonne de monotonie est violée par les arcs négatifs.",
    ],
  },
  {
    id: "S3",
    code: "S3",
    title: "Bellman-Ford sur Graphe B",
    subtitle: "Résolution exacte en présence de poids négatifs",
    durationLabel: "3 min",
    graphId: "graph-b",
    algorithm: "bellman-ford",
    sourceId: "0",
    targetId: "1",
    mode: "single",
    objective:
      "Montrer comment Bellman-Ford trouve les distances exactes sur le Graphe B grâce aux |V| - 1 passes de relâchement global.",
    expectedSummary:
      "Distances optimales exactes : 0:0, 1:4 (0→2→1), 2:7 (0→2), 3:5 (0→2→3). Arrêt anticipé dès convergence.",
    keyTalkingPoints: [
      "Aucun sommet n'est figé prématurément : chaque arête est réévaluée à chaque passe.",
      "La passe 2 exploite l'arc négatif 2 → 1 (-3) pour corriger d(1) de 5 à 4.",
      "Arrêt anticipé si une passe n'effectue aucune relaxation.",
    ],
  },
  {
    id: "S4",
    code: "S4",
    title: "Comparaison parallèle Dijkstra vs Bellman-Ford",
    subtitle: "Analyse comparative côte à côte sur le même graphe",
    durationLabel: "1 min",
    graphId: "graph-a",
    algorithm: "dijkstra",
    sourceId: "a",
    targetId: "g",
    mode: "comparison",
    objective:
      "Comparer en direct le nombre d'arêtes examinées, de relaxations, d'opérations et la complexité théorique des deux algorithmes.",
    expectedSummary:
      "Résultats identiques sur Graphe A (d(g)=9), mais Dijkstra examine significativement moins d'arêtes que les passes exhaustives de Bellman-Ford.",
    keyTalkingPoints: [
      "Mêmes données d'entrée, exécution synchronisée sans fausser les métriques.",
      "Distinction explicite entre temps mesuré (ms) et complexité théorique O((V+E)log V) vs O(V×E).",
      "Possibilité de basculer sur Graphe B en 1 clic pour comparer la correction.",
    ],
  },
  {
    id: "S5",
    code: "S5",
    title: "Détection d'un cycle négatif par Bellman-Ford",
    subtitle: "Mise en évidence d'un cycle absorbant lors de la |V|-ième passe",
    durationLabel: "1 min",
    graphId: "graph-c",
    algorithm: "bellman-ford",
    sourceId: "S",
    targetId: "D",
    mode: "single",
    objective:
      "Démontrer la |V|-ième passe de vérification de Bellman-Ford et la propagation de -∞ sur les sommets affectés.",
    expectedSummary:
      "Cycle A → B → C → A (somme -3) détecté : événement NEGATIVE_CYCLE_DETECTED et sommets A, B, C, D marqués à -∞.",
    keyTalkingPoints: [
      "Après |V|-1 passes, si une arête reste relâchable, un cycle négatif accessible existe.",
      "Propagation BFS depuis le cycle pour identifier tous les sommets dont la distance tend vers -∞.",
      "Alerte explicite indiquant qu'aucun plus court chemin fini n'existe vers D.",
    ],
  },
];

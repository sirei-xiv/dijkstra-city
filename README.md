# Dijkstra City

Application web interactive de visualisation algorithmique et de simulation urbaine sur Dakar (**Master 1 Systèmes d'Information — UADB**).

## Architecture en 4 couches

1. **`src/engine/`** — Moteur algorithmique pur TypeScript (0 dépendance React/DOM) :
   - `heap/MinHeap.ts` : Tas binaire minimum manuel (`insert`, `extractMin`, `decreaseKey`, `heapifyUp`, `heapifyDown`) avec sous-événements Avant/Après.
   - `dijkstra/dijkstra.ts` : Algorithme de Dijkstra ($O((V+E)\log V)$) avec alerte `NEGATIVE_WEIGHT_WARNING` et mode pédagogique forcé (`forceRunOnNegative`).
   - `bellman-ford/bellmanFord.ts` : Algorithme de Bellman-Ford ($O(V \times E)$) avec arrêt anticipé, $|V|$-ième passe de vérification et détection de cycles négatifs (`NEGATIVE_CYCLE_DETECTED`, propagation `-∞`).
   - `path-reconstruction/reconstructPath.ts` & `validation.ts`.
2. **`src/data/`** — Graphes de référence validés (`Graphe A`, `Graphe B`, `Graphe C`, `Graphe D — Dakar`) et 5 scénarios de soutenance (`S1` à `S5`).
3. **`src/visualization/` & `src/components/`** — Rendu interactif du graphe, visualiseur du tas binaire synchronisé, tableau des distances dynamique, journal pédagogique et barre de contrôle temporel.
4. **`src/app/`** — Pages Next.js App Router (`/dashboard`, `/algorithm-studio`, `/heap-visualizer`, `/comparison`, `/scenarios`, `/graph-laboratory`, `/city-explorer`, `/analytics`).

## Commandes

```bash
# Installation
npm install

# Serveur de développement
npm run dev

# Tests unitaires (MinHeap, Dijkstra, Bellman-Ford)
npx vitest run

# Build de production
npm run build
npm start
```

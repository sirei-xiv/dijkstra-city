# **DIJKSTRA CITY**

## **DOSSIER UX/UI — SPÉCIFICATIONS VISUELLES ET INTERACTIVES**

**Document :** DC-UXUI-001  
**Version :** 1.0  
**Projet :** Dijkstra City — Application interactive de visualisation de Dijkstra et Bellman-Ford  
**Destinataire :** Agence de conception et de développement  
**Client :** Groupe M1 SI — UADB  
**Périmètre :** Conception de l'expérience utilisateur, interface graphique, interactions et comportements visuels de l'application.

---

# **1\. OBJET ET PORTÉE DU DOCUMENT**

## **1.1 Mission confiée à l'équipe UX/UI**

L'agence doit concevoir une application web qui donne à l'utilisateur la possibilité de comprendre, manipuler et observer concrètement le fonctionnement des algorithmes de plus courts chemins.

L'interface doit faire coexister trois dimensions :

1. **La dimension géographique :** une représentation 3D de Dakar, ses rues, ses intersections et un taxi qui se déplace.  
2. **La dimension algorithmique :** un graphe pondéré, l'exécution de Dijkstra ou Bellman-Ford et la visualisation du tas binaire.  
3. **La dimension pédagogique :** les distances, les prédécesseurs, les opérations, les résultats, les explications et les indicateurs de progression.

Le défi de conception consiste à rendre ces trois dimensions compréhensibles simultanément, sans transformer l'écran en tableau de bord surchargé.

## **1.2 Principe directeur**

L'application ne doit pas ressembler à un simple site web contenant une carte et quelques graphiques.

Elle doit évoquer un véritable **centre de contrôle algorithmique urbain** : l'utilisateur choisit un graphe, configure une exécution, observe l'algorithme travailler, inspecte le tas binaire et comprend pourquoi un chemin est retenu.

Le graphisme doit servir la compréhension. Aucun effet visuel ne doit masquer une opération algorithmique ou induire une interprétation erronée.

## **1.3 Référentiel des exigences**

Dans ce document :

* **EXIGENCE DU CAHIER DES CHARGES :** fonctionnalité explicitement prévue dans le périmètre initial.  
* **RECOMMANDATION UX/UI :** proposition complémentaire de l'agence pour assurer une expérience cohérente.  
* **À VALIDER :** élément nécessitant une décision du client ou une vérification technique avant production.

Les priorités fonctionnelles initiales sont conservées :

| Priorité | Signification |
| ----- | ----- |
| P0 | Indispensable |
| P1 | Important |
| P2 | Bonus |
| P3 | Optionnel |

Une interface ne doit jamais donner l'impression qu'une fonctionnalité P2 ou P3 est déjà opérationnelle si elle n'a pas été développée.

---

# **2\. DIRECTION ARTISTIQUE**

## **2.1 Identité visuelle recherchée**

**Positionnement :** technologie, cartographie urbaine, ingénierie, simulation et visualisation scientifique.

Le résultat attendu doit être moderne, précis, sobre et immersif.

Il faut éviter :

* les interfaces trop colorées ;  
* les dégradés décoratifs omniprésents ;  
* les cartes excessivement arrondies ;  
* les animations sans utilité ;  
* les icônes ambiguës ;  
* les tableaux trop petits ;  
* les panneaux qui se chevauchent ;  
* les effets 3D qui rendent les informations difficiles à lire.

## **2.2 Palette de couleurs proposée**

La palette suivante constitue une recommandation de direction artistique. Elle devra être appliquée de façon cohérente dans tous les modules.

| Usage | Couleur | Code |
| ----- | ----- | ----- |
| Fond principal | Bleu nuit profond | `#0B1220` |
| Fond secondaire | Bleu ardoise | `#111C2E` |
| Surface des panneaux | Bleu sombre | `#172438` |
| Bordures | Bleu gris | `#293A50` |
| Texte principal | Blanc légèrement bleuté | `#F3F6FC` |
| Texte secondaire | Gris bleuté | `#A8B5C7` |
| Accent principal | Cyan | `#22D3EE` |
| Accent secondaire | Bleu électrique | `#3B82F6` |
| Succès / chemin optimal | Vert | `#22C55E` |
| Avertissement | Ambre | `#F59E0B` |
| Erreur / cycle négatif | Rouge | `#EF4444` |
| Information neutre | Gris | `#64748B` |

### **Règles d'utilisation**

* Le cyan sert à identifier les éléments interactifs et les sélections.  
* Le vert indique un résultat validé ou un chemin optimal confirmé.  
* Le jaune ou l'ambre signale une opération en cours ou un état à surveiller.  
* Le rouge signale une erreur, une situation invalide ou un cycle négatif détecté.  
* Le gris représente les éléments non encore explorés ou inactifs.

**Important :** la couleur ne doit jamais être le seul moyen de transmettre une information. Chaque état doit également posséder un libellé, une icône, un motif ou une autre distinction visuelle.

## **2.3 Typographie**

Recommandation :

* Titres et navigation : Inter ou équivalent.  
* Texte courant : Inter.  
* Données numériques, distances, poids et valeurs algorithmiques : JetBrains Mono ou équivalent monospace.

Hiérarchie indicative :

| Élément | Taille desktop |
| ----- | ----- |
| Titre de page | 24–30 px |
| Titre de panneau | 15–18 px |
| Texte courant | 14 px |
| Libellé secondaire | 12–13 px |
| Valeur KPI | 24–30 px |
| Valeur algorithmique | 13–15 px |

Les tailles devront rester lisibles sur des écrans de résolution moyenne.

## **2.4 Formes et composants**

* Rayon des panneaux : 10 à 14 px.  
* Rayon des boutons : 7 à 9 px.  
* Bordures discrètes.  
* Ombres légères uniquement lorsque nécessaires à la séparation des couches.  
* Espacement régulier basé sur une grille de 8 px.  
* Icônes cohérentes, issues d'une seule bibliothèque.  
* Boutons avec états normal, survolé, actif, désactivé et chargement.

## **2.5 Ambiance générale**

L'interface principale adopte un thème sombre.

La carte peut conserver une apparence géographique réaliste, mais ses couches de visualisation algorithmique doivent rester parfaitement contrastées.

Le thème clair, s'il est proposé ultérieurement, ne doit pas être prioritaire sur la qualité du thème sombre.

---

# **3\. ARCHITECTURE GÉNÉRALE DE L'INTERFACE**

## **3.1 Structure de navigation**

L'application doit être organisée autour d'une navigation latérale persistante.

Les entrées recommandées sont :

1. Vue d'ensemble  
2. City Explorer  
3. Graph Studio  
4. Algorithm Studio  
5. Heap Visualizer  
6. Comparaison  
7. Mode soutenance  
8. Paramètres

Le module de rapport PDF peut être accessible depuis les résultats et l'espace d'analyse.

Cette organisation est une recommandation de navigation. Elle ne modifie pas le périmètre fonctionnel initial.

## **3.2 Structure globale desktop**

L'écran doit être construit selon quatre zones :

**A. Barre latérale**

* Logo Dijkstra City.  
* Navigation principale.  
* Indication du module actif.  
* Accès aux paramètres.  
* Indication de l'état de l'application.

**B. Barre supérieure**

* Nom de la page.  
* Sélection du graphe.  
* Sélection de l'algorithme.  
* Statut de l'exécution.  
* Bouton d'accès au mode soutenance.

**C. Zone de travail**

* Carte ou graphe principal.  
* Panneaux d'informations.  
* Visualisations complémentaires.  
* Résultats.

**D. Barre de contrôle inférieure**

* Lecture.  
* Pause.  
* Étape précédente.  
* Étape suivante.  
* Vitesse.  
* Progression de l'exécution.

## **3.3 Maquette structurelle de référence**

```
┌──────────────────────────────────────────────────────────────────────────┐
│ DIJKSTRA CITY     Graphe A     DIJKSTRA     Prêt       MODE SOUTENANCE    │
├──────────────┬───────────────────────────────────────────────────────────┤
│              │                                                           │
│  OVERVIEW    │  TITRE DU MODULE                                          │
│              │  Description courte / contexte                            │
│  EXPLORER    │                                                           │
│              │  ┌──────────────────────────────┬───────────────────────┐  │
│  GRAPH       │  │                              │                       │  │
│  STUDIO      │  │                              │  PANNEAU D'ANALYSE    │  │
│              │  │      ESPACE PRINCIPAL        │                       │  │
│  ALGORITHM   │  │                              │  KPI / DISTANCES      │  │
│  STUDIO      │  │      CARTE OU GRAPHE         │                       │  │
│              │  │                              │  ÉVÉNEMENTS           │  │
│  HEAP        │  │                              │                       │  │
│  VISUALIZER  │  │                              │  TAS / RÉSULTATS      │  │
│              │  └──────────────────────────────┴───────────────────────┘  │
│  COMPARISON  │                                                           │
│              ├───────────────────────────────────────────────────────────┤
│  SETTINGS    │  ◀ PRÉCÉDENT   ▶ LECTURE   ⏭ SUIVANT   VITESSE   1x       │
│              │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
└──────────────┴───────────────────────────────────────────────────────────┘
```

La disposition exacte doit s'adapter à chaque module. Il ne faut pas imposer un panneau de droite identique partout si cela réduit la surface utile de la carte ou du graphe.

## **3.4 Dimensions de référence**

Pour la conception des maquettes :

* Desktop de référence : 1440 × 900 px.  
* Desktop compact : 1280 × 800 px.  
* Tablette : 1024 × 768 px.  
* Smartphone : 390 × 844 px.

Les dimensions sont des bases de conception, pas des restrictions de compatibilité.

---

# **4\. SPÉCIFICATION DES ÉCRANS**

# **ÉCRAN 01 — TABLEAU DE BORD**

**Module associé :** M6 — KPI dynamiques  
**Priorité fonctionnelle :** P1  
**Objectif :** donner une vue synthétique de l'état de l'application et permettre d'accéder rapidement aux principaux espaces.

## **4.1 Organisation**

La page comporte :

1. Un en-tête de bienvenue.  
2. Une zone de sélection du graphe.  
3. Des cartes KPI.  
4. Une zone d'accès rapide aux modules.  
5. Une zone de scénarios disponibles.  
6. Un résumé de la dernière exécution.

## **4.2 Cartes KPI**

Les cartes peuvent présenter :

* Nombre de sommets.  
* Nombre d'arêtes.  
* Algorithme utilisé lors de la dernière exécution.  
* Nombre de sommets explorés.  
* Nombre de relaxations.  
* Durée de calcul mesurée.

Chaque indicateur comporte :

* un libellé explicite ;  
* une valeur ;  
* une unité lorsqu'elle existe ;  
* une courte explication au survol ou à la demande.

Les valeurs doivent provenir de l'état réel de l'application. Ne pas afficher de chiffres fictifs en production.

## **4.3 Accès rapides**

Prévoir des tuiles pour :

* Explorer la ville.  
* Créer un graphe.  
* Lancer Dijkstra.  
* Lancer Bellman-Ford.  
* Visualiser le tas.  
* Ouvrir le mode soutenance.

Chaque tuile contient une icône, un titre et une description courte.

## **4.4 État initial**

Si aucune exécution n'a encore été réalisée, afficher :

« Aucune exécution pour le moment. Choisissez un graphe pour commencer. »

Ne pas afficher de fausses statistiques pour remplir l'espace.

---

# **ÉCRAN 02 — CITY EXPLORER : CARTE 3D**

**Module associé :** M1 — Carte 3D  
**Priorité :** P0

## **5.1 Objectif**

Permettre à l'utilisateur d'explorer une représentation numérique de Dakar et d'observer les rues, bâtiments, intersections et éléments de circulation.

La carte constitue l'espace visuel principal de Dijkstra City.

## **5.2 Composition de l'écran**

L'espace cartographique doit occuper environ 70 à 80 % de la zone de travail disponible.

Le panneau latéral contient les informations de contexte et les commandes de visibilité.

### **Barre supérieure de la carte**

Afficher :

* Nom de la ville ou zone.  
* Nom du graphe actif.  
* Bouton de recentrage.  
* Contrôle de zoom.  
* Sélecteur de couches.  
* Sélecteur de caméra.  
* Bouton plein écran.

### **Couche cartographique**

La scène doit présenter :

* Réseau routier.  
* Intersections.  
* Bâtiments 3D.  
* Marquages routiers lorsque les données le permettent.  
* Feux de circulation si leur représentation est effectivement disponible.  
* Piétons et véhicules simulés si ces animations sont implémentées.

### **Panneau de couches**

Prévoir des interrupteurs indépendants :

* Bâtiments.  
* Routes.  
* Graphe.  
* Étiquettes.  
* Taxi.  
* Feux.  
* Trafic.  
* Piétons.

Les couches non disponibles doivent être masquées ou clairement identifiées comme non implémentées. Ne pas proposer des commandes inactives.

## **5.3 Contrôles de navigation**

| Action | Interaction |
| ----- | ----- |
| Zoom avant | Molette ou bouton \+ |
| Zoom arrière | Molette ou bouton − |
| Déplacement | Glisser sur la carte |
| Rotation | Interaction dédiée ou commande caméra |
| Inclinaison | Interaction dédiée |
| Recentrage | Bouton « Recentrer » |
| Plein écran | Bouton d'agrandissement |

L'interface doit présenter une petite aide contextuelle des commandes.

## **5.4 États visuels**

Prévoir :

* Chargement de la carte.  
* Carte disponible.  
* Erreur de chargement.  
* Connexion aux données cartographiques indisponible.  
* Couche désactivée.  
* Zone sans données.  
* Mode performance réduite.

En cas de perte de connexion, la carte ne doit pas faire disparaître le reste de l'application.

## **5.5 Exigence de qualité**

La carte doit rester lisible même lorsque plusieurs couches sont activées.

Le graphe doit être visuellement distinct des routes de fond. Les poids des arêtes ne doivent pas se superposer de façon illisible.

---

# **ÉCRAN 03 — TAXI 3D ET CAMÉRAS**

**Module associé :** M2 — Taxi 3D  
**Priorité :** P0

## **6.1 Présentation**

Le taxi doit être un élément visuel central, mais il ne doit jamais être confondu avec un sommet du graphe ou une simple icône décorative.

Il doit suivre le chemin calculé et respecter la géométrie de la route utilisée.

## **6.2 Apparence**

Le modèle 3D doit présenter :

* Une carrosserie identifiable.  
* Des roues visibles.  
* Des vitres.  
* Des phares.  
* Des feux arrière.  
* Des clignotants si cette fonctionnalité est activée.

Le modèle doit rester identifiable à différentes distances de caméra.

## **6.3 Caméras**

Deux vues sont prévues dans le cahier des charges :

**Vue troisième personne**

* Caméra située derrière et légèrement au-dessus du taxi.  
* Taxi visible dans la scène.  
* Suivi fluide.  
* Possibilité de revenir à la vue générale.

**Vue première personne**

* Caméra placée à la position du conducteur.  
* Tableau de bord visible.  
* Route dans l'axe de déplacement.

Un contrôle de sélection de caméra doit être disponible.

## **6.4 Animation du déplacement**

Le taxi doit :

* Suivre la géométrie du chemin.  
* Tourner progressivement aux intersections.  
* Adapter son orientation à la direction du déplacement.  
* Accélérer et freiner si la simulation le prévoit.  
* S'arrêter à la fin du parcours.

La progression du taxi doit être synchronisée avec les étapes de lecture de l'algorithme.

**Règle fondamentale :** le taxi ne doit jamais inventer un itinéraire différent du chemin calculé par le moteur algorithmique.

## **6.5 Effets visuels**

Les effets suivants sont prévus dans le cahier des charges :

* Traînée lumineuse.  
* Particules lors de l'accélération.  
* Phares.  
* Clignotants.  
* Feux stop.

Ils doivent pouvoir être réduits ou désactivés en mode performance.

---

# **ÉCRAN 04 — GRAPHE SUPERPOSÉ À LA CARTE**

**Module associé :** M3 — Graphe superposé  
**Priorité :** P0

## **7.1 Objectif**

Rendre visible la correspondance entre :

* les intersections géographiques ;  
* les sommets du graphe ;  
* les routes ;  
* les arêtes pondérées ;  
* le chemin retenu par l'algorithme.

## **7.2 Représentation des sommets**

Chaque sommet est affiché comme un point circulaire lumineux.

Il possède :

* un identifiant ;  
* une position ;  
* une distance provisoire ;  
* un prédécesseur ;  
* un état algorithmique.

### **États visuels recommandés**

| État | Représentation |
| ----- | ----- |
| Non découvert | Gris |
| Découvert | Cyan |
| En cours d'exploration | Ambre |
| Traité | Orange ou couleur dédiée |
| Chemin final | Vert |
| Source | Bleu distinctif |

Ces états doivent être documentés dans une légende accessible depuis la carte.

## **7.3 Représentation des arêtes**

Chaque arête doit afficher son poids lorsque le niveau de zoom le permet.

Prévoir :

* une ligne discrète pour une arête non explorée ;  
* une mise en évidence lors de la relaxation ;  
* un état distinct pour une arête retenue dans le chemin final ;  
* une flèche si le graphe est orienté.

Les arêtes doivent rester lisibles lorsqu'elles se croisent.

## **7.4 Interaction avec un sommet**

Au clic sur un sommet, ouvrir une fiche contextuelle :

* Identifiant du sommet.  
* Distance actuelle.  
* Prédécesseur.  
* Nombre d'arêtes incidentes.  
* État d'exploration.  
* Position géographique si disponible.

## **7.5 Interaction avec une arête**

Au clic sur une arête, afficher :

* Sommet de départ.  
* Sommet d'arrivée.  
* Poids.  
* Orientation.  
* État de relaxation.  
* Éventuelle appartenance au chemin final.

## **7.6 Chemin optimal**

À la fin de l'exécution, le chemin retenu doit être mis en évidence par une couleur verte et une épaisseur supérieure à celle des autres arêtes.

Le chemin doit rester identifiable même si les autres couches sont activées.

---

# **ÉCRAN 05 — GRAPH STUDIO**

**Module associé :** M13 — Graph Studio  
**Priorité :** P2

## **8.1 Objectif**

Permettre à l'utilisateur de créer, modifier, charger et sauvegarder des graphes.

## **8.2 Organisation**

L'écran est divisé en trois zones :

**Zone A — Barre d'outils**

* Ajouter un sommet.  
* Ajouter une arête.  
* Sélectionner.  
* Déplacer.  
* Supprimer.  
* Annuler.  
* Rétablir.

**Zone B — Espace de dessin**

* Sommets.  
* Arêtes.  
* Poids.  
* Flèches d'orientation.  
* Sélection visuelle.

**Zone C — Inspecteur**

* Propriétés de l'élément sélectionné.  
* Paramètres du graphe.  
* Validation.  
* Import et export.

## **8.3 Création d'un sommet**

L'utilisateur active « Ajouter un sommet », puis clique sur l'espace de dessin.

Le système crée un sommet et lui attribue un identifiant unique.

L'utilisateur peut ensuite modifier son libellé.

## **8.4 Création d'une arête**

L'utilisateur sélectionne l'outil « Ajouter une arête », puis relie deux sommets.

Une fenêtre de saisie ou un panneau latéral permet de définir :

* Poids.  
* Orientation.  
* Sommet de départ.  
* Sommet d'arrivée.

Le poids doit être validé avant l'enregistrement.

## **8.5 Modification**

L'utilisateur doit pouvoir :

* déplacer un sommet ;  
* modifier un poids ;  
* changer l'orientation si le modèle le permet ;  
* supprimer une arête ;  
* supprimer un sommet et ses arêtes associées.

Une confirmation est requise avant une suppression importante.

## **8.6 Validation du graphe**

Avant l'exécution, le système doit vérifier :

* Identifiants uniques.  
* Sommets existants.  
* Arêtes valides.  
* Poids numériques.  
* Source et destination existantes.  
* Compatibilité du graphe avec l'algorithme sélectionné.

Si Dijkstra est sélectionné, les poids négatifs doivent déclencher une alerte bloquante ou une proposition de basculement vers Bellman-Ford.

Un graphe contenant des poids négatifs ne doit pas être présenté comme un cas valide de Dijkstra.

## **8.7 Chargement des graphes de référence**

Prévoir des entrées clairement identifiées :

* Graphe A.  
* Graphe B.

Leur contenu doit être chargé depuis les données validées du projet. Les valeurs affichées dans l'interface ne doivent pas être ressaisies manuellement à différents endroits de l'application.

## **8.8 Sauvegarde**

Formats attendus :

* JSON pour la sauvegarde.  
* JSON pour l'import.

Afficher une confirmation après sauvegarde.

En cas de format invalide, expliquer précisément l'erreur.

---

# **ÉCRAN 06 — ALGORITHM STUDIO**

**Modules associés :** M4 — Moteur Dijkstra et exécution algorithmique ; M7 — Contrôles temporels  
**Priorité :** P0 pour l'exécution de Dijkstra et les traces ; P1 pour les contrôles avancés.

## **9.1 Objectif**

Cet écran constitue le cœur pédagogique de l'application.

Il doit permettre de lancer l'algorithme et de suivre chaque étape de son exécution.

L'utilisateur doit comprendre :

* quel sommet est traité ;  
* pourquoi il est sélectionné ;  
* quelles arêtes sont examinées ;  
* quelles distances sont mises à jour ;  
* comment évolue le tas ;  
* comment le chemin final est obtenu.

## **9.2 Configuration avant exécution**

Avant de lancer un algorithme, présenter un panneau de configuration :

| Champ | Description |
| ----- | ----- |
| Graphe | Graphe A, graphe B ou graphe personnalisé |
| Algorithme | Dijkstra ou Bellman-Ford |
| Source | Sommet de départ |
| Destination | Facultative selon le scénario |
| Vitesse | 0,5x ; 1x ; 2x ; 4x |
| Mode | Exécution complète ou pédagogique |

Le bouton « Lancer l'exécution » doit rester désactivé tant que les paramètres obligatoires ne sont pas valides.

## **9.3 Organisation de l'espace d'exécution**

La zone principale doit comporter :

**Zone centrale : visualisation du graphe**

* Graphe complet.  
* Sommet courant.  
* Arêtes examinées.  
* Chemin provisoire.  
* Chemin final.

**Panneau latéral : état algorithmique**

* Sommet courant.  
* Distance courante.  
* Prédécesseur.  
* Nombre de sommets traités.  
* Nombre de relaxations.  
* État de l'exécution.

**Panneau inférieur : journal d'événements**

* Étape.  
* Opération.  
* Sommet concerné.  
* Valeur avant.  
* Valeur après.  
* Explication.

## **9.4 Tableau des distances**

Le tableau doit présenter :

| Sommet | Distance | Prédécesseur | État |
| ----- | ----- | ----- | ----- |
| A | 0 | — | Source |
| B | ∞ | — | Non découvert |
| C | ∞ | — | Non découvert |

Les valeurs ci-dessus illustrent uniquement l'état initial d'un exemple. Les valeurs réelles doivent provenir du graphe chargé.

Le tableau doit être mis à jour au rythme des événements de l'algorithme.

Les valeurs infinies doivent être représentées clairement, par exemple par `∞`, et non par une cellule vide.

## **9.5 Journal pédagogique**

Chaque événement doit être présenté avec une phrase courte.

Exemples de formulations :

* « Le sommet C est extrait du tas. »  
* « L'arête C → D est examinée. »  
* « La nouvelle distance de D est meilleure que l'ancienne. »  
* « Le prédécesseur de D devient C. »  
* « La distance de D reste inchangée. »

L'explication doit être générée à partir de l'événement réel. Elle ne doit pas raconter une opération qui n'a pas eu lieu.

## **9.6 Visualisation des relaxations**

Lorsqu'une arête est examinée :

1. L'arête est mise en évidence.  
2. Le poids est rendu visible.  
3. La distance candidate est présentée.  
4. La comparaison avec la distance existante est affichée.  
5. Le résultat est indiqué.  
6. Le tableau est mis à jour si nécessaire.

Cette séquence doit être compréhensible même lorsque l'exécution est ralentie.

## **9.7 Fin d'exécution**

À la fin, afficher :

* Statut terminé.  
* Distance finale.  
* Chemin reconstitué.  
* Nombre de sommets traités.  
* Nombre de relaxations.  
* Durée de calcul.  
* Complexité théorique applicable.

Si aucune destination n'est accessible, afficher explicitement « Aucun chemin trouvé ».

---

# **ÉCRAN 07 — HEAP VISUALIZER**

**Module associé :** M5 — Visualisation du tas  
**Priorité :** P0

## **10.1 Objectif**

Rendre visible la structure du tas binaire minimum utilisée par l'algorithme de Dijkstra.

La visualisation doit être directement synchronisée avec le véritable tas utilisé par le moteur algorithmique.

**Interdiction :** construire un arbre décoratif indépendant du moteur et prétendre qu'il représente le tas réel.

## **10.2 Organisation**

L'écran doit comporter :

* Zone de visualisation du tas.  
* Panneau des opérations.  
* Tableau du contenu du tas.  
* Indication de l'opération courante.  
* Comparaison avant/après.  
* Contrôles de lecture.

## **10.3 Représentation graphique**

Le tas est représenté sous forme d'arbre binaire.

Chaque nœud affiche :

* identifiant du sommet ;  
* distance associée ;  
* position dans le tableau si utile.

La racine doit être visuellement identifiable.

Les liens parent-enfant doivent être nets et ne pas se croiser inutilement.

## **10.4 Opérations visualisées**

Le système doit représenter les opérations suivantes :

* `insert`  
* `extractMin`  
* `decreaseKey`  
* `heapifyUp`  
* `heapifyDown`

Chaque opération doit être présentée dans une séquence compréhensible.

### **Exemple : extractMin**

1. La racine est mise en évidence.  
2. Le minimum est extrait.  
3. Le dernier élément prend la place de la racine.  
4. Le système compare les enfants.  
5. Le déplacement nécessaire est animé.  
6. Le nouvel état du tas est affiché.

### **Exemple : heapifyUp**

1. Le nœud concerné est sélectionné.  
2. Son parent est identifié.  
3. Les clés sont comparées.  
4. Un échange est effectué si la propriété du tas est violée.  
5. Le processus continue jusqu'au rétablissement de la propriété.

## **10.5 Présentation avant/après**

L'écran doit permettre de comparer :

* État du tas avant l'opération.  
* État du tas après l'opération.

La comparaison peut être réalisée en deux panneaux ou par une transition animée.

## **10.6 Mode 3D**

Le cahier des charges prévoit une visualisation 3D.

Recommandation : proposer un mode 3D immersif et conserver une vue 2D ou simplifiée comme solution de repli.

Le mode 3D ne doit pas empêcher de lire les valeurs ni de comprendre la structure.

## **10.7 Indicateurs**

Afficher :

* Taille actuelle du tas.  
* Racine actuelle.  
* Opération exécutée.  
* Nombre d'échanges.  
* Position de l'élément concerné.

Toutes les données doivent correspondre à l'état réel de la structure.

---

# **ÉCRAN 08 — COMPARAISON DIJKSTRA / BELLMAN-FORD**

**Module associé :** M14  
**Priorité :** P1

## **11.1 Objectif**

Permettre de comparer les deux algorithmes sur un même graphe lorsque le scénario est pertinent.

## **11.2 Organisation**

L'écran doit être divisé en deux espaces :

| Panneau gauche | Panneau droit |
| ----- | ----- |
| Dijkstra | Bellman-Ford |
| Graphe et état de l'exécution | Graphe et état de l'exécution |
| Tableau des distances | Tableau des distances |
| KPI | KPI |
| Journal d'événements | Journal d'événements |

Les deux panneaux doivent utiliser les mêmes données d'entrée.

## **11.3 Synchronisation**

Les contrôles de lecture doivent permettre :

* lecture simultanée ;  
* pause simultanée ;  
* progression par étape ;  
* redémarrage ;  
* comparaison des résultats.

La synchronisation visuelle ne doit pas imposer artificiellement le même nombre d'opérations aux deux algorithmes.

## **11.4 Comparaison des résultats**

Afficher notamment :

* Distances finales.  
* Prédécesseurs.  
* Nombre de relaxations.  
* Durée de calcul mesurée.  
* Complexité théorique.

La complexité théorique doit être présentée séparément de la durée mesurée.

## **11.5 Cas des poids négatifs**

Le graphe B comporte des poids négatifs.

L'interface doit expliquer que Dijkstra n'offre pas de garantie générale de correction avec des poids négatifs, tandis que Bellman-Ford peut les prendre en charge et détecter les cycles négatifs accessibles depuis la source.

Ne pas afficher un résultat incorrect comme un simple échec visuel : expliquer le problème algorithmique.

---

# **ÉCRAN 09 — MODE SOUTENANCE**

**Module associé :** M12  
**Priorité :** P0

## **12.1 Objectif**

Proposer une interface de démonstration contrôlée, stable et adaptée à une présentation devant un jury.

Le mode soutenance doit réduire les distractions et faciliter l'enchaînement des scénarios.

## **12.2 Écran d'accueil**

Afficher :

**DIJKSTRA CITY — LIVE DEMONSTRATION**

Puis les scénarios disponibles :

| Scénario | Contenu | Durée indicative |
| ----- | ----- | ----- |
| S1 | Dijkstra sur graphe A | 3 min |
| S2 | Limites de Dijkstra sur graphe B | 2 min |
| S3 | Bellman-Ford sur graphe B | 3 min |
| S4 | Comparaison des algorithmes | 1 min |
| S5 | Détection d'un cycle négatif | 1 min |

Les durées sont celles du scénario de démonstration prévu. Elles ne doivent pas être confondues avec la durée réelle de calcul.

## **12.3 Fiche de scénario**

Chaque scénario doit présenter :

* Titre.  
* Objectif pédagogique.  
* Graphe utilisé.  
* Algorithme.  
* Source.  
* Résultat attendu.  
* Bouton « Démarrer ».  
* Bouton « Recommencer ».

## **12.4 Interface de démonstration**

En mode soutenance :

* Masquer les commandes non essentielles.  
* Agrandir la visualisation principale.  
* Conserver les KPI importants.  
* Rendre les résultats immédiatement lisibles.  
* Limiter les notifications.  
* Préserver l'accès aux contrôles de lecture.

## **12.5 Mode jury**

Le cahier des charges prévoit que l'enseignante puisse modifier les graphes en temps réel.

Prévoir un accès aux opérations d'édition sans quitter complètement le contexte de démonstration.

Une modification doit invalider l'exécution précédente et imposer une nouvelle validation avant le lancement.

## **12.6 Mode défi**

Le cahier des charges prévoit un mode défi.

L'interface peut proposer des questions et des situations à résoudre. Les réponses doivent être calculées à partir du moteur algorithmique, et non préfabriquées sous forme de réponses textuelles arbitraires.

## **12.7 Vidéo de secours**

Prévoir un panneau de secours permettant de lancer une vidéo locale si la démonstration interactive devient indisponible.

La vidéo doit être identifiée comme une séquence enregistrée, et non comme une exécution en direct.

---

# **ÉCRAN 10 — KPI ET ANALYTICS CENTER**

**Module associé :** M6  
**Priorité :** P1

## **13.1 Objectif**

Présenter les données de l'exécution de façon synthétique et exploitable.

## **13.2 Indicateurs principaux**

Prévoir les indicateurs suivants :

1. Distance totale du chemin final, lorsqu'une destination est définie.  
2. Nombre de sommets explorés.  
3. Nombre d'arêtes examinées ou relaxées.  
4. Taille actuelle du tas.  
5. Durée de calcul.  
6. Complexité théorique.

Chaque indicateur doit posséder une définition accessible.

## **13.3 Graphiques**

Le cahier des charges prévoit :

* Sparklines.  
* Heatmap.  
* Timeline.  
* Histogrammes.  
* Graphique de taille du tas.  
* Indication du temps restant estimé.

Ces éléments doivent apparaître uniquement lorsque les données nécessaires existent.

Une estimation du temps restant doit être identifiée comme une estimation et ne doit pas être présentée comme une mesure exacte.

## **13.4 Heatmap**

La heatmap doit représenter les zones ou sommets explorés.

Elle doit posséder une légende et une échelle explicite.

Si la simulation n'utilise pas de données géographiques, la heatmap doit être présentée dans l'espace du graphe, et non comme une carte de trafic réelle.

## **13.5 Timeline**

La timeline doit afficher les événements dans leur ordre réel.

L'utilisateur peut cliquer sur un événement pour accéder à l'étape correspondante si l'historique de l'exécution est disponible.

---

# **ÉCRAN 11 — CONTRÔLES TEMPORELS**

**Module associé :** M7  
**Priorité :** P1

## **14.1 Objectif**

Permettre à l'utilisateur de parcourir l'exécution comme une vidéo interactive.

## **14.2 Barre de contrôle**

Elle doit comporter :

* Retour au début.  
* Étape précédente.  
* Lecture.  
* Pause.  
* Étape suivante.  
* Vitesse.  
* Barre de progression.

## **14.3 Vitesses**

Les vitesses prévues sont :

* 0,5x.  
* 1x.  
* 2x.  
* 4x.

La vitesse modifie le rythme de présentation, pas les résultats du calcul.

## **14.4 Barre de progression**

Afficher :

* Position actuelle.  
* Nombre total d'événements.  
* Progression visuelle.  
* Possibilité de sélectionner une étape.

Exemple de libellé : « Étape 12 sur 38 ».

## **14.5 Comportements obligatoires**

* La pause doit interrompre l'animation sans effacer l'état.  
* L'étape suivante doit avancer d'un événement.  
* L'étape précédente doit restaurer l'état antérieur.  
* Le retour au début doit restaurer l'état initial.  
* La lecture doit reprendre à partir de la position courante.  
* Le changement de vitesse ne doit pas modifier la séquence d'événements.

---

# **ÉCRAN 12 — ENVIRONNEMENT : JOUR, NUIT, TRAFIC ET MÉTÉO**

**Modules associés :** M8, M9 et M10  
**Priorités :** P2 et P3

## **15.1 Panneau environnement**

Créer un panneau discret accessible depuis la carte.

Il regroupe :

* Mode jour/nuit.  
* Intensité lumineuse.  
* Trafic.  
* Météo.  
* Effets visuels.

## **15.2 Mode jour/nuit**

Le passage entre les deux modes doit être progressif.

En mode nuit :

* fond cartographique adapté ;  
* phares activés ;  
* éclairage cohérent ;  
* visibilité suffisante du graphe.

Le mode nuit ne doit pas réduire le contraste des données algorithmiques.

## **15.3 Trafic**

Les rues peuvent être colorées selon une congestion simulée :

* Vert : circulation fluide.  
* Jaune : circulation modérée.  
* Rouge : congestion élevée.

Un libellé doit préciser qu'il s'agit de données simulées.

L'option d'évitement des rues congestionnées doit être explicitement séparée du calcul du plus court chemin standard. Si elle modifie les poids, l'interface doit l'indiquer.

## **15.4 Météo**

Les effets prévus sont :

* Pluie.  
* Brouillard.  
* Neige.

Ces effets sont secondaires. Ils ne doivent jamais masquer les sommets, les arêtes, le taxi ou les informations essentielles.

La neige n'est pas un élément indispensable du premier niveau de livraison.

---

# **ÉCRAN 13 — AUDIO ET SONS**

**Module associé :** M11  
**Priorité :** P2

## **16.1 Panneau audio**

Prévoir :

* Activation/désactivation globale.  
* Volume général.  
* Sons du moteur.  
* Clignotants.  
* Freinage.  
* Ambiance urbaine.

## **16.2 Comportements**

Les sons doivent correspondre aux événements visuels.

Exemples :

* moteur pendant le déplacement ;  
* clignotant à l'approche d'un virage ;  
* freinage à l'arrêt.

L'application doit démarrer sans imposer l'activation du son.

---

# **ÉCRAN 14 — RAPPORT PDF**

**Module associé :** M15  
**Priorité :** P3

## **17.1 Accès**

Le bouton « Exporter PDF » doit être accessible depuis la page de résultats.

## **17.2 Contenu du rapport**

Le rapport peut contenir :

* Nom du graphe.  
* Algorithme utilisé.  
* Source.  
* Destination.  
* Distances finales.  
* Prédécesseurs.  
* Chemin retenu.  
* KPI.  
* Complexité théorique.  
* Résumé de l'exécution.  
* Graphiques utiles.

## **17.3 État de génération**

Prévoir :

* Préparation.  
* Génération.  
* Succès.  
* Échec.

Le bouton de téléchargement ne doit apparaître comme disponible qu'après génération réussie.

---

# **5\. COMPORTEMENTS TRANSVERSAUX**

## **18.1 Notifications**

Les notifications doivent être sobres et apparaître dans une zone constante.

Types :

* Succès.  
* Information.  
* Avertissement.  
* Erreur.

Exemples :

* « Graphe chargé. »  
* « Exécution terminée. »  
* « Poids négatif détecté : Dijkstra ne peut pas garantir le résultat. »  
* « Impossible de charger la carte. »

Une notification importante doit rester visible suffisamment longtemps pour être lue.

## **18.2 Fenêtres de confirmation**

Une confirmation est nécessaire pour :

* Supprimer un graphe.  
* Réinitialiser une exécution.  
* Remplacer un graphe modifié.  
* Quitter un scénario en cours avec des changements non sauvegardés.

## **18.3 États de chargement**

Chaque module doit définir :

* état initial ;  
* chargement ;  
* succès ;  
* erreur ;  
* absence de données.

Ne jamais laisser une zone vide sans explication.

## **18.4 Recherche et sélection**

Les listes de graphes et de sommets doivent être sélectionnables facilement.

Lorsqu'une liste est longue, proposer une recherche textuelle.

## **18.5 Historique**

Recommandation : conserver un historique local des dernières exécutions pendant la session afin de faciliter les comparaisons et les retours pédagogiques.

Cette fonction est complémentaire et ne doit pas être présentée comme une exigence initiale.

---

# **6\. RESPONSIVE DESIGN**

## **19.1 Desktop**

Le desktop est le format de référence.

Il doit afficher simultanément :

* navigation ;  
* visualisation principale ;  
* panneau de données ;  
* contrôles.

La priorité est de conserver une surface importante pour la carte ou le graphe.

## **19.2 Tablette**

Sur tablette :

* navigation latérale rétractable ;  
* panneaux latéraux transformables en tiroirs ;  
* commandes de lecture accessibles ;  
* visualisation principale prioritaire.

## **19.3 Smartphone**

Le smartphone doit proposer une expérience adaptée, et non une réduction miniature du desktop.

Ordre recommandé :

1. Barre supérieure.  
2. Visualisation principale.  
3. Contrôles de lecture.  
4. KPI synthétiques.  
5. Tableau des distances.  
6. Journal d'événements.  
7. Détails du tas.

Les panneaux doivent pouvoir être ouverts sous forme d'accordéons ou de tiroirs.

Le mode 3D doit pouvoir être simplifié si le matériel ne permet pas un rendu fluide.

## **19.4 Orientation**

L'application doit fonctionner en portrait et en paysage.

Pour les visualisations complexes, le paysage peut être recommandé sans bloquer l'utilisation en portrait.

---

# **7\. ACCESSIBILITÉ ET ERGONOMIE**

## **20.1 Navigation clavier**

Les éléments interactifs doivent être accessibles au clavier.

Prévoir :

* focus visible ;  
* ordre de tabulation logique ;  
* activation par Entrée ou Espace ;  
* fermeture des fenêtres par Échap lorsque pertinent.

## **20.2 Contraste**

Respecter les recommandations WCAG 2.1 AA.

Les textes secondaires doivent rester suffisamment lisibles.

## **20.3 Informations visuelles**

Les états algorithmiques doivent être compréhensibles sans dépendre uniquement des couleurs.

## **20.4 Animations**

Prévoir une réduction des animations pour les utilisateurs qui le demandent.

Les transitions ne doivent pas ralentir l'accès aux résultats.

## **20.5 Libellés**

Chaque bouton doit avoir un nom explicite ou une infobulle accessible.

Éviter les icônes sans libellé lorsqu'elles correspondent à une action importante.

---

# **8\. PERFORMANCE ET QUALITÉ DU RENDU**

## **21.1 Priorité à la lisibilité**

Une interface fluide mais illisible est considérée comme non conforme.

La carte, le graphe, le taxi et le tas doivent conserver une hiérarchie visuelle claire.

## **21.2 Qualité graphique adaptative**

Recommandation : prévoir trois niveaux de rendu.

| Niveau | Configuration |
| ----- | ----- |
| Élevé | Bâtiments, ombres, effets et animations détaillées |
| Standard | 3D allégée, ombres réduites, effets limités |
| Économique | Animations simplifiées et couches secondaires désactivées |

Le niveau peut être automatique ou sélectionnable.

## **21.3 Priorité des ressources**

En cas de limitation matérielle, conserver dans cet ordre :

1. Exactitude du moteur algorithmique.  
2. Lisibilité du graphe.  
3. Synchronisation des événements.  
4. Tableau des distances.  
5. Visualisation du tas.  
6. Animation du taxi.  
7. Effets environnementaux secondaires.

## **21.4 Chargement**

La carte et les modèles 3D doivent être chargés progressivement.

L'application doit pouvoir présenter une interface utilisable avant la fin du chargement de toutes les ressources secondaires.

## **21.5 Dégradation contrôlée**

Si le rendu 3D échoue :

* proposer une vue simplifiée ;  
* conserver l'algorithme ;  
* conserver les tableaux ;  
* conserver les contrôles ;  
* afficher une explication claire.

Une erreur graphique ne doit pas empêcher la démonstration algorithmique.

---

# **9\. DESIGN SYSTEM À LIVRER**

L'agence doit fournir un système de composants réutilisables.

## **22.1 Composants de base**

* Bouton principal.  
* Bouton secondaire.  
* Bouton icône.  
* Champ de saisie.  
* Sélecteur.  
* Interrupteur.  
* Onglets.  
* Badge d'état.  
* Carte KPI.  
* Tableau.  
* Infobulle.  
* Fenêtre modale.  
* Notification.  
* Barre de progression.  
* Accordéon.  
* Panneau latéral.

## **22.2 Composants spécialisés**

* Sommet du graphe.  
* Arête pondérée.  
* Étiquette de distance.  
* Indicateur de relaxation.  
* Nœud du tas.  
* Contrôle de lecture.  
* Carte de scénario.  
* Carte de résultat.  
* Légende cartographique.  
* Panneau d'inspection.

## **22.3 États des composants**

Chaque composant interactif doit définir :

* normal ;  
* survolé ;  
* sélectionné ;  
* désactivé ;  
* erreur ;  
* chargement.

## **22.4 Documentation**

Le design system doit inclure :

* palette ;  
* typographie ;  
* espacements ;  
* dimensions ;  
* composants ;  
* règles de comportement ;  
* exemples d'utilisation.

---

# **10\. MAQUETTES ET LIVRABLES ATTENDUS**

L'agence doit livrer les éléments suivants avant de commencer l'intégration complète.

## **23.1 Maquettes basse fidélité**

* Tableau de bord.  
* City Explorer.  
* Graph Studio.  
* Algorithm Studio.  
* Heap Visualizer.  
* Comparaison.  
* Mode soutenance.  
* Paramètres.

## **23.2 Maquettes haute fidélité**

Les mêmes écrans doivent être finalisés avec :

* couleurs ;  
* typographie ;  
* composants ;  
* icônes ;  
* hiérarchie visuelle ;  
* états interactifs ;  
* comportements responsive.

## **23.3 Prototypes interactifs**

Le prototype doit permettre de simuler au minimum :

1. Sélection d'un graphe.  
2. Configuration d'une exécution.  
3. Lancement.  
4. Passage à l'étape suivante.  
5. Consultation des distances.  
6. Consultation du tas.  
7. Fin d'exécution.  
8. Affichage du résultat.

## **23.4 Formats de livraison**

* Fichier source du design dans l'outil de conception choisi.  
* Export des maquettes.  
* Bibliothèque de composants.  
* Prototype interactif.  
* Documentation UX/UI.  
* Spécifications des interactions.  
* Références des icônes et ressources visuelles.

---

# **11\. CRITÈRES DE VALIDATION UX/UI**

La validation ne doit pas se limiter à l'appréciation esthétique.

| Référence | Critère | Résultat attendu |
| ----- | ----- | ----- |
| UX-01 | Navigation | L'utilisateur identifie facilement les modules |
| UX-02 | Tableau de bord | Les indicateurs sont compréhensibles |
| UX-03 | Carte | Les couches sont distinguables |
| UX-04 | Graphe | Sommets et arêtes restent lisibles |
| UX-05 | Algorithme | Les événements sont compréhensibles |
| UX-06 | Distances | Les valeurs sont lisibles et actualisées |
| UX-07 | Tas | Les opérations sont visuellement explicables |
| UX-08 | Comparaison | Les deux algorithmes sont comparables |
| UX-09 | Soutenance | Les scénarios sont accessibles rapidement |
| UX-10 | Responsive | Les écrans s'adaptent sans perte fonctionnelle majeure |
| UX-11 | Accessibilité | Contraste et navigation clavier sont conformes |
| UX-12 | Erreurs | Les erreurs sont explicites et récupérables |

## **24.1 Tests utilisateurs à effectuer**

Faire tester les prototypes par des utilisateurs qui n'ont pas participé à leur conception.

Ils doivent pouvoir :

* trouver le Graph Studio ;  
* charger un graphe ;  
* identifier la source ;  
* lancer une exécution ;  
* comprendre une relaxation ;  
* consulter le tas ;  
* retrouver le chemin final ;  
* comparer les deux algorithmes.

L'équipe de conception doit noter les difficultés observées et corriger les maquettes avant développement.

---

# **12\. POINTS DE VIGILANCE ET DÉCISIONS À FAIRE VALIDER**

Les éléments suivants doivent être clarifiés avant la finalisation des maquettes.

## **25.1 Carte géographique et graphe algorithmique**

Le cahier des charges prévoit des intersections réelles et des routes réelles.

L'agence doit confirmer la manière dont les sommets du graphe algorithmique seront reliés aux coordonnées géographiques.

Une simple superposition graphique ne suffit pas : les données du graphe et la géométrie routière doivent être cohérentes.

## **25.2 Poids des arêtes**

Le poids affiché doit être défini sans ambiguïté.

S'agit-il :

* d'une distance géographique ;  
* d'un temps de trajet simulé ;  
* d'un coût abstrait ;  
* d'une valeur issue du sujet académique ?

Ces modèles ne doivent pas être mélangés silencieusement.

## **25.3 Graphe A et graphe B**

Les graphes de référence doivent conserver leurs données d'origine.

Leur représentation graphique doit être fidèle aux données validées. Les résultats affichés doivent provenir du moteur testé.

## **25.4 Dijkstra et poids négatifs**

L'interface doit éviter de suggérer que Dijkstra est garanti correct sur un graphe contenant des poids négatifs.

Une alerte pédagogique doit apparaître avant l'exécution.

## **25.5 Cycle négatif**

Le scénario doit distinguer :

* cycle négatif accessible depuis la source ;  
* cycle négatif inaccessible depuis la source.

La présentation doit correspondre au comportement réel du moteur Bellman-Ford.

## **25.6 Animations 3D**

Le taxi, les bâtiments, les piétons, les feux, les particules, la météo et les ombres constituent des charges graphiques différentes.

L'agence doit établir une stratégie de qualité adaptative. Les animations secondaires ne doivent pas compromettre les visualisations essentielles.

## **25.7 Fonctionnalités optionnelles**

Les éléments P2 et P3 ne doivent pas retarder la réalisation des fonctionnalités P0.

L'agence doit obtenir la validation des fonctionnalités prioritaires avant d'investir dans les effets visuels secondaires.

---

# **13\. ORDRE DE CONCEPTION RECOMMANDÉ**

La conception doit se dérouler dans l'ordre suivant :

| Étape | Travail | Livrable |
| ----- | ----- | ----- |
| 1 | Identité visuelle et design system | Charte graphique |
| 2 | Architecture de navigation | Plan de navigation |
| 3 | Tableau de bord | Maquette |
| 4 | City Explorer | Maquette détaillée |
| 5 | Graphe superposé | Maquette et légende |
| 6 | Algorithm Studio | Maquette et interactions |
| 7 | Heap Visualizer | Maquette et animations |
| 8 | Graph Studio | Maquette et interactions |
| 9 | Comparaison | Maquette |
| 10 | Mode soutenance | Maquette |
| 11 | Responsive | Déclinaisons |
| 12 | Prototype | Prototype interactif |
| 13 | Validation | Rapport de retours et corrections |

La conception de l'Algorithm Studio et du Heap Visualizer doit être réalisée avec une attention particulière : ce sont les espaces où l'application démontre réellement sa valeur pédagogique et technique.

---

# **14\. CONDITIONS DE VALIDATION FINALE**

Le dossier UX/UI sera considéré comme validé lorsque :

* Tous les écrans prévus sont maquetés.  
* La navigation est définie.  
* Les composants réutilisables sont documentés.  
* Les états des interfaces sont définis.  
* Les interactions sont décrites.  
* Les vues desktop, tablette et mobile sont prévues.  
* Les visualisations algorithmiques sont lisibles.  
* Le tas binaire est représenté de manière compréhensible.  
* Les erreurs et cas particuliers sont traités.  
* Le prototype interactif est disponible.  
* Les décisions techniques et visuelles en attente sont identifiées.  
* Les maquettes ont été validées avant l'intégration.

---

# **15\. INSTRUCTION FINALE À L'AGENCE**

L'agence est chargée de concevoir une interface qui donne à Dijkstra City une identité visuelle forte sans sacrifier la rigueur scientifique.

La carte 3D, le taxi et les effets visuels doivent créer une expérience immersive. Le graphe, le moteur algorithmique, les traces d'exécution et le tas binaire doivent constituer le cœur démonstratif de l'application.

La qualité du résultat ne sera pas évaluée uniquement à partir de son apparence. Elle sera évaluée à partir de la cohérence entre ce que l'utilisateur voit, ce que le moteur calcule et ce que l'application explique.

**Une animation ne doit jamais raconter une opération qui n'a pas été exécutée. Une valeur affichée ne doit jamais être inventée. Un chemin présenté comme optimal doit être celui effectivement calculé et validé par le moteur.**

La priorité de conception est donc la suivante :

1. Une interface immédiatement compréhensible.  
2. Une visualisation algorithmique scientifiquement fidèle.  
3. Une représentation graphique élégante et immersive.  
4. Une synchronisation parfaite entre moteur, graphe, tas et taxi.  
5. Une expérience stable et exploitable dans les conditions de démonstration.

**Livrable attendu : une expérience complète, cohérente et prête à être traduite en application web par l'équipe de développement.**


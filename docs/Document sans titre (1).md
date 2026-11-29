Je vais rédiger ce document comme un **cahier des charges technique et fonctionnel destiné à une agence spécialisée en développement de logiciels**, et non comme une simple description d'idée ou une liste de fonctionnalités.

L'agence qui recevra ce document devra pouvoir comprendre le produit sans avoir besoin de deviner les intentions du client : ce qu'elle doit développer, ce que chaque écran doit afficher, comment chaque interaction doit fonctionner, comment les données circulent, comment les algorithmes doivent être exécutés, comment les animations doivent réagir et comment la livraison sera évaluée.

Le document portera exclusivement sur l'application Dijkstra City.

# **DIJKSTRA CITY — Spécifications intégrales de conception et de développement**

DOCUMENT DE CONSULTATION · CAHIER DES CHARGES FONCTIONNEL, UX/UI ET TECHNIQUE · VERSION 2.0

# **DIJKSTRA CITY**

## **Cahier des charges intégral — Conception, développement et livraison de l'application**

**Version :** 2.0 — Spécifications détaillées  
**Client :** Groupe M1 Systèmes d'Information — UADB  
**Produit :** Dijkstra City  
**Nature :** Application web interactive de visualisation algorithmique et de simulation urbaine  
**Destinataire :** Agence de développement logiciel, équipe UX/UI, architectes logiciels, développeurs frontend et backend, ingénieurs 3D et QA.

---

# **1\. MISSION ET ATTENTES DU CLIENT**

## **1.1. Objet de la mission**

Le client souhaite faire concevoir et développer une application web dénommée **Dijkstra City**, destinée à rendre les algorithmes de recherche de plus courts chemins visuellement compréhensibles, interactifs et démontrables.

L'application doit combiner :

* Un environnement urbain représenté en trois dimensions.  
* Une carte routière interactive.  
* Un graphe pondéré superposé à l'environnement cartographique.  
* Un moteur algorithmique intégrant Dijkstra et Bellman-Ford.  
* Une implémentation manuelle d'un tas binaire minimum.  
* Une visualisation des opérations internes des algorithmes.  
* Un véhicule 3D qui suit le chemin calculé.  
* Un tableau de bord analytique.  
* Un système de lecture, de pause et de navigation dans l'exécution.  
* Un éditeur permettant de créer et modifier des graphes.  
* Un espace de comparaison des algorithmes.  
* Un mode de démonstration permettant de présenter des scénarios prédéfinis.

L'application ne doit pas être une simple animation illustrant un résultat déjà calculé. Elle doit être capable d'exécuter réellement les algorithmes, d'enregistrer leurs étapes et de représenter fidèlement leur évolution.

## **1.2. Vision produit**

Dijkstra City doit être conçu comme un laboratoire numérique de recherche opérationnelle et d'algorithmique appliquée à la mobilité urbaine.

L'expérience recherchée est celle d'un véritable logiciel professionnel de visualisation, dans lequel l'utilisateur peut passer d'une vue géographique à une vue algorithmique, examiner les structures de données, intervenir sur les graphes et observer les conséquences de ses modifications.

L'application doit être suffisamment intuitive pour qu'un utilisateur novice comprenne les opérations principales, tout en offrant suffisamment de profondeur pour qu'un utilisateur techniquement avancé puisse examiner les détails de l'exécution.

## **1.3. Principes directeurs**

L'agence devra respecter les principes suivants :

1. La correction algorithmique est prioritaire sur les effets visuels.  
2. Chaque animation doit correspondre à un événement réel du moteur.  
3. Les données présentées doivent être traçables.  
4. Les graphes doivent être modifiables.  
5. Les calculs doivent être reproductibles.  
6. L'interface doit rester cohérente entre les différents modules.  
7. L'application doit fonctionner sans dépendre obligatoirement d'un service externe pour les démonstrations principales.  
8. Les fonctionnalités avancées ne doivent pas dégrader les fonctionnalités fondamentales.  
9. L'utilisateur doit pouvoir comprendre ce qui se passe à chaque étape.  
10. L'ensemble doit être livré avec des tests et une documentation technique.

# **2\. IDENTITÉ VISUELLE ET DIRECTION ARTISTIQUE**

## **2.1. Positionnement esthétique**

Nous demandons une identité visuelle premium, technologique, contemporaine et professionnelle.

La direction artistique doit s'inspirer des interfaces de centres de contrôle intelligents, des plateformes de cartographie avancées et des logiciels d'analyse de données.

L'interface doit éviter deux extrêmes :

* Une interface trop scolaire, constituée de simples tableaux et de boutons.  
* Une interface excessivement futuriste, surchargée d'effets lumineux et difficile à utiliser.

Le résultat recherché est un équilibre entre sophistication visuelle, lisibilité et efficacité fonctionnelle.

## **2.2. Palette chromatique**

Palette principale proposée :

| Élément | Couleur | Code |
| ----- | ----- | ----- |
| Fond principal | Bleu nuit profond | \#0B1120 |
| Fond secondaire | Bleu ardoise | \#111C2E |
| Cartes et panneaux | Bleu graphite | \#172438 |
| Bordures | Gris bleuté | \#293B51 |
| Accent principal | Cyan | \#19C6D8 |
| Accent secondaire | Bleu électrique | \#478BFF |
| Succès | Vert émeraude | \#27C98B |
| Avertissement | Ambre | \#F2B84B |
| Erreur | Rouge | \#F05D68 |
| Bellman-Ford | Violet | \#A78BFA |
| Texte principal | Blanc cassé | \#EDF3FA |
| Texte secondaire | Gris bleuté | \#94A6BC |

Les couleurs ne devront jamais être employées uniquement à des fins décoratives. Elles devront avoir une signification fonctionnelle constante.

## **2.3. Typographie**

Utiliser une combinaison typographique professionnelle :

* Inter ou Geist pour les interfaces.  
* JetBrains Mono pour les distances, les poids, les identifiants, les traces et les données techniques.

Les titres devront être hiérarchisés. Les données numériques devront être alignées et faciles à comparer.

## **2.4. Système de composants**

Développer un système de composants réutilisables comprenant :

* Boutons primaires, secondaires et tertiaires.  
* Boutons iconographiques.  
* Champs de formulaire.  
* Menus déroulants.  
* Sélecteurs de sommets.  
* Cartes KPI.  
* Tableaux de données.  
* Badges de statut.  
* Fenêtres modales.  
* Panneaux latéraux.  
* Infobulles.  
* Notifications.  
* Indicateurs de progression.  
* Barres de lecture temporelle.  
* Contrôles de zoom.  
* Légendes graphiques.  
* Sélecteurs de couleurs.  
* Contrôles de caméra.  
* Indicateurs de chargement.

Les composants devront avoir des états normalisés : normal, survolé, actif, désactivé, sélectionné, erreur et chargement.

# **3\. ARCHITECTURE GÉNÉRALE DE L'APPLICATION**

## **3.1. Structure de navigation**

L'application sera organisée autour d'une barre de navigation latérale persistante.

Les entrées principales seront :

1. Dashboard.  
2. City Explorer.  
3. Graph Laboratory.  
4. Algorithm Studio.  
5. Heap Visualizer.  
6. Analytics Center.  
7. Algorithm Comparison.  
8. Scenario Center.  
9. Settings.

La navigation devra rester visible sur les écrans principaux et pouvoir être réduite pour libérer de l'espace.

## **3.2. En-tête général**

L'en-tête devra afficher :

* Logo et nom Dijkstra City.  
* Nom de l'espace actif.  
* Graphe actuellement sélectionné.  
* Algorithme actif.  
* Statut de l'exécution.  
* Bouton de retour à l'accueil.  
* Accès aux paramètres.  
* Bouton de plein écran.

Le statut de l'exécution devra être explicite :

* Ready.  
* Running.  
* Paused.  
* Completed.  
* Failed.  
* Loading.

## **3.3. Organisation des espaces**

Chaque espace devra avoir une fonction clairement identifiée. Il ne faudra pas afficher tous les outils simultanément dans un écran surchargé.

Les informations communes pourront être réutilisées dans différents espaces, mais les fonctions spécialisées devront conserver leur propre environnement.

# **4\. MODULE 01 — DASHBOARD**

## **4.1. Objectif**

Le Dashboard est le point d'entrée de l'application. Il doit donner une vue générale des activités, des graphes disponibles, des algorithmes et des démonstrations.

## **4.2. Composition de l'écran**

### **A. Zone supérieure**

Afficher :

* Une formule de bienvenue sobre.  
* Le titre « Algorithmic Control Center ».  
* Une courte présentation de l'application.  
* Un bouton principal « Launch Workspace ».  
* Un bouton secondaire « Explore Scenarios ».

### **B. Cartes statistiques**

Afficher les indicateurs suivants :

* Nombre de graphes disponibles.  
* Nombre de scénarios prédéfinis.  
* Nombre d'algorithmes disponibles.  
* Nombre de simulations réalisées.

Ces valeurs devront provenir de l'application et non être écrites en dur.

### **C. Accès rapides**

Présenter des cartes permettant d'accéder directement à :

* City Explorer.  
* Graph Laboratory.  
* Algorithm Studio.  
* Heap Visualizer.  
* Algorithm Comparison.

Chaque carte devra comporter une icône, un titre, une description et une action.

### **D. Graphes récents**

Afficher les derniers graphes ouverts ou modifiés.

Pour chaque graphe :

* Nom.  
* Nombre de sommets.  
* Nombre d'arêtes.  
* Type de graphe.  
* Date de modification.  
* Action d'ouverture.

### **E. Scénarios recommandés**

Afficher les scénarios disponibles avec une indication de leur objectif.

## **4.3. Interactions**

Un clic sur une carte doit ouvrir l'espace correspondant.

Un clic sur un graphe doit charger ses données dans l'environnement de travail.

Un clic sur un scénario doit ouvrir une fiche de présentation avant de lancer son exécution.

# **5\. MODULE 02 — CITY EXPLORER**

## **5.1. Objectif**

Créer un environnement cartographique 3D représentant une portion de Dakar ou une autre zone urbaine sélectionnée.

L'utilisateur doit pouvoir explorer la ville, visualiser les rues, sélectionner des intersections et observer un véhicule suivant un itinéraire.

## **5.2. Technologie recommandée**

* MapLibre GL JS pour la cartographie.  
* OpenStreetMap pour les données géographiques.  
* Three.js pour les objets 3D complémentaires.  
* Données GeoJSON pour les routes et les entités géographiques.  
* Un format de modèle 3D GLTF/GLB pour le véhicule.

L'utilisation de MapLibre et Three.js devra être organisée pour éviter les conflits de rendu et les duplications inutiles.

## **5.3. Présentation visuelle**

La carte devra occuper la partie centrale de l'écran.

Elle devra présenter :

* Les routes.  
* Les intersections.  
* Les bâtiments disponibles.  
* Les points d'intérêt.  
* Les véhicules simulés lorsque cette option est activée.  
* Les sommets du graphe lorsqu'un graphe est chargé.

Les bâtiments pourront être extrudés en trois dimensions lorsque les données cartographiques le permettent.

L'environnement devra privilégier une représentation réaliste mais lisible.

## **5.4. Contrôles cartographiques**

L'utilisateur devra pouvoir :

* Zoomer et dézoomer.  
* Déplacer la carte.  
* Changer l'orientation de la caméra.  
* Incliner la vue.  
* Recentrer la carte.  
* Passer d'une vue 2D à une vue 3D.  
* Activer et désactiver les bâtiments.  
* Activer et désactiver les routes secondaires.  
* Afficher ou masquer les couches du graphe.

Un contrôle de caméra devra permettre de retrouver rapidement la vue initiale.

## **5.5. Sélection des intersections**

Lorsqu'un utilisateur sélectionne une intersection :

* Un marqueur apparaît.  
* L'identifiant de l'intersection est affiché.  
* Ses coordonnées sont disponibles.  
* Ses voisins peuvent être consultés.  
* Les arêtes associées peuvent être examinées.

Une infobulle devra présenter les informations utiles sans masquer la carte.

## **5.6. Mode jour et nuit**

Prévoir deux apparences :

**Mode jour :**

* Carte claire.  
* Bâtiments visibles.  
* Routes contrastées.  
* Éclairage neutre.

**Mode nuit :**

* Carte sombre.  
* Routes plus lumineuses.  
* Éclairage des bâtiments.  
* Phares des véhicules si disponibles.

La transition entre les modes devra être progressive.

## **5.7. Gestion des données cartographiques**

L'application devra distinguer :

* Les données géographiques issues d'OpenStreetMap.  
* Les poids pédagogiques définis dans les graphes.  
* Les données simulées.  
* Les données réellement mesurées lorsqu'une source fiable est intégrée.

Les poids du graphe pédagogique ne devront jamais être présentés automatiquement comme des distances routières réelles.

## **5.8. Comportement en cas de problème réseau**

Si le fond cartographique ne peut pas être chargé :

* Afficher un message explicatif.  
* Conserver l'accès aux graphes locaux.  
* Permettre l'exécution des algorithmes.  
* Utiliser une représentation locale de substitution si elle a été préchargée.

L'application ne devra pas devenir inutilisable lorsque le fournisseur de tuiles est indisponible.

# **6\. MODULE 03 — TAXI 3D**

## **6.1. Objectif**

Créer un véhicule 3D identifiable qui suit le chemin calculé par le moteur algorithmique.

Le véhicule représente visuellement le résultat de l'algorithme.

## **6.2. Modèle graphique**

Utiliser un modèle GLTF ou GLB de taxi urbain.

Le modèle devra présenter :

* Une carrosserie détaillée.  
* Des vitres.  
* Des roues.  
* Des phares.  
* Des feux arrière.  
* Des matériaux adaptés.  
* Des proportions cohérentes.

Le taxi devra être visible sous différents angles.

## **6.3. Déplacement**

Le véhicule devra suivre une succession de coordonnées représentant son itinéraire.

Le déplacement ne devra pas se faire par téléportation.

L'interpolation devra être progressive entre deux points.

Le système devra calculer :

* La position courante.  
* La direction de déplacement.  
* L'orientation du véhicule.  
* La progression sur le segment.  
* La vitesse simulée.

Le véhicule devra ralentir visuellement à l'approche d'un virage si le mode physique est activé.

## **6.4. Virages**

À chaque changement de direction :

* Le véhicule devra s'orienter progressivement.  
* Les roues avant pourront être orientées.  
* Les clignotants pourront être activés.  
* La transition devra éviter les rotations brusques.

## **6.5. Caméras**

Prévoir trois modes :

1. Vue aérienne : visualisation de l'ensemble du trajet.  
2. Vue poursuite : caméra qui suit le taxi.  
3. Vue subjective : caméra embarquée.

L'utilisateur devra pouvoir changer de caméra pendant la simulation.

## **6.6. Synchronisation**

Le taxi ne doit jamais décider lui-même du chemin.

Il reçoit un itinéraire produit par le moteur de calcul ou par le service de routage cartographique.

Le moteur fournit les données nécessaires à la visualisation. L'animation exploite ces données sans modifier les résultats algorithmiques.

## **6.7. Animations complémentaires**

Prévoir en option :

* Rotation des roues.  
* Phares.  
* Clignotants.  
* Feux stop.  
* Légère accélération.  
* Ralentissement.  
* Traînée lumineuse discrète.

Les effets ne doivent pas détourner l'attention du graphe.

# **7\. MODULE 04 — GRAPH LABORATORY**

## **7.1. Objectif**

Cet espace constitue le laboratoire de manipulation des graphes.

L'utilisateur doit pouvoir créer, consulter, modifier, charger et sauvegarder des graphes pondérés.

## **7.2. Interface**

L'écran sera composé de trois zones :

**Zone gauche : panneau de propriétés**

* Informations du graphe.  
* Type de graphe.  
* Nombre de sommets.  
* Nombre d'arêtes.  
* Paramètres.  
* Liste des sommets.

**Zone centrale : éditeur graphique**

* Sommets.  
* Arêtes.  
* Poids.  
* Sélections.  
* Interactions.

**Zone droite : inspecteur**

* Informations du sommet sélectionné.  
* Informations de l'arête sélectionnée.  
* Voisins.  
* Paramètres modifiables.

## **7.3. Création des sommets**

L'utilisateur pourra ajouter un sommet par clic sur l'espace de travail.

Une fenêtre ou un panneau permettra de renseigner :

* Identifiant.  
* Nom.  
* Position.  
* Coordonnées géographiques facultatives.

Les identifiants devront être uniques.

## **7.4. Création des arêtes**

L'utilisateur pourra relier deux sommets.

L'interface permettra de préciser :

* Sommet de départ.  
* Sommet d'arrivée.  
* Poids.  
* Sens de l'arête.  
* Type de relation.

Les poids négatifs seront autorisés dans les graphes destinés à Bellman-Ford.

## **7.5. Modification**

L'utilisateur pourra :

* Renommer un sommet.  
* Déplacer un sommet.  
* Modifier un poids.  
* Inverser une relation.  
* Supprimer un sommet.  
* Supprimer une arête.

La suppression d'un sommet devra également supprimer les arêtes qui lui sont associées.

## **7.6. Validation**

Avant de lancer Dijkstra, l'application devra vérifier :

* L'existence du sommet source.  
* L'existence du sommet destination lorsqu'il est spécifié.  
* La validité des identifiants.  
* La présence éventuelle de poids négatifs.

En présence de poids négatifs, l'application devra avertir l'utilisateur et proposer Bellman-Ford.

Dijkstra ne devra pas être exécuté comme s'il garantissait un résultat correct sur un graphe arbitraire à poids négatifs.

## **7.7. Sauvegarde**

Les graphes devront pouvoir être sauvegardés localement au format JSON.

Un mécanisme d'importation devra vérifier le contenu du fichier avant de l'intégrer.

Prévoir également :

* Export JSON.  
* Import JSON.  
* Duplication d'un graphe.  
* Réinitialisation.  
* Renommage.  
* Suppression avec confirmation.

## **7.8. Graphes prédéfinis**

Intégrer au minimum :

* Graphe A du sujet.  
* Graphe B du sujet.  
* Un graphe de démonstration supplémentaire.  
* Un graphe avec plusieurs chemins possibles.  
* Un graphe comportant des sommets inaccessibles.  
* Un graphe comportant un cycle négatif pour Bellman-Ford.

Les deux graphes pédagogiques devront conserver leurs données de référence.

# **8\. MODULE 05 — ALGORITHM STUDIO**

## **8.1. Objectif**

Cet espace est le centre opérationnel de l'application.

Il doit permettre de lancer les algorithmes, d'observer leur exécution et d'examiner leurs résultats.

## **8.2. Présentation générale**

L'interface sera organisée en quatre zones :

1. Visualisation du graphe.  
2. Panneau des résultats.  
3. Panneau d'état de l'algorithme.  
4. Barre de contrôle temporel.

## **8.3. Configuration d'une exécution**

Avant le lancement, l'utilisateur devra sélectionner :

* Le graphe.  
* L'algorithme.  
* Le sommet source.  
* Le sommet destination, facultatif.  
* Le mode d'exécution.  
* Le niveau de détail de la visualisation.

Le bouton « Run Algorithm » ne sera actif que lorsque les paramètres nécessaires seront valides.

## **8.4. Dijkstra**

Le moteur devra effectuer les opérations suivantes :

1. Initialisation des distances.  
2. Initialisation des prédécesseurs.  
3. Insertion du sommet source dans le tas.  
4. Extraction du sommet de distance minimale.  
5. Examen de ses voisins.  
6. Relaxation des arêtes.  
7. Mise à jour des distances.  
8. Mise à jour des prédécesseurs.  
9. Mise à jour du tas lorsque nécessaire.  
10. Arrêt lorsque les conditions de terminaison sont satisfaites.  
11. Reconstruction du chemin.

Le système devra enregistrer les étapes de l'exécution.

## **8.5. Visualisation des opérations**

Chaque étape devra provoquer une mise à jour cohérente des différents panneaux.

Exemples :

* Initialisation : affichage des distances infinies.  
* Extraction : mise en évidence du sommet extrait.  
* Examen : mise en évidence de l'arête.  
* Relaxation réussie : mise à jour de la distance.  
* Relaxation échouée : indication qu'aucune amélioration n'est obtenue.  
* Terminaison : affichage du chemin final.

La visualisation devra permettre de distinguer une arête simplement examinée d'une arête ayant effectivement permis une amélioration.

## **8.6. Bellman-Ford**

Le moteur devra effectuer :

1. Initialisation des distances.  
2. Relaxation de toutes les arêtes pendant au maximum V-1 passages.  
3. Enregistrement des changements.  
4. Arrêt anticipé si un passage ne produit aucune amélioration.  
5. Vérification finale des possibilités de relaxation.  
6. Détection d'un cycle négatif accessible depuis la source.

L'interface devra afficher les passages successifs et les changements de distance.

En cas de cycle négatif accessible, l'application devra signaler que les plus courts chemins ne sont pas définis de manière finie pour les sommets concernés.

## **8.7. Tableau des distances**

Afficher un tableau comportant :

| Sommet | Distance | Prédécesseur | Statut |
| ----- | ----- | ----- | ----- |
| A | 0 | — | Source |
| B | 5 | A | Découvert |
| C | 2 | A | Traité |

Les données ci-dessus constituent uniquement un exemple de présentation. Le tableau devra être généré dynamiquement.

Le tableau devra se mettre à jour à chaque étape.

## **8.8. Reconstruction du chemin**

À la fin de l'exécution, l'application devra afficher :

* Le chemin calculé.  
* La distance totale.  
* Le nombre de sommets traversés.  
* Le nombre d'arêtes utilisées.  
* L'état du calcul.

Le chemin devra également être mis en évidence dans la représentation graphique.

En cas d'absence de chemin, un message approprié devra être affiché.

## **8.9. Modes d'exécution**

Prévoir :

* Exécution complète.  
* Exécution étape par étape.  
* Exécution automatique animée.  
* Exécution accélérée.  
* Exécution avec arrêt sur erreur.

L'utilisateur devra pouvoir choisir le mode avant le lancement ou pendant une pause lorsque cela est pertinent.

# **9\. MODULE 06 — HEAP VISUALIZER**

## **9.1. Objectif**

Visualiser le tas binaire minimum utilisé par Dijkstra.

Ce module est particulièrement important : le tas ne doit pas être représenté comme une simple décoration. Il doit refléter exactement la structure de données utilisée par le moteur.

## **9.2. Représentation**

Le tas devra être présenté simultanément sous deux formes :

* Arbre binaire.  
* Tableau représentant les éléments du tas.

Chaque nœud affichera :

* Identifiant du sommet.  
* Distance associée.  
* Position dans le tableau.

La racine correspondra toujours à l'élément minimal.

## **9.3. Opérations à visualiser**

### **Insert**

Afficher l'insertion d'un élément à la dernière position disponible.

Montrer les comparaisons et les échanges successifs pendant la remontée.

### **ExtractMin**

Mettre en évidence la racine.

Afficher son extraction, le remplacement par le dernier élément et la descente nécessaire pour rétablir la propriété du tas.

### **DecreaseKey**

Afficher la modification de priorité d'un sommet.

Visualiser la remontée éventuelle de l'élément.

### **HeapifyUp**

Mettre en évidence les comparaisons avec le parent et les échanges.

### **HeapifyDown**

Mettre en évidence les comparaisons avec les enfants et les échanges.

## **9.4. Animation**

Chaque opération devra être décomposée en événements visualisables.

Prévoir :

* Mise en évidence de l'élément actif.  
* Mise en évidence du parent.  
* Mise en évidence des enfants.  
* Animation des échanges.  
* Mise à jour du tableau.  
* Mise à jour de l'arbre.  
* Affichage de l'opération en cours.

## **9.5. Vue avant/après**

Lorsqu'une opération est sélectionnée, l'utilisateur pourra consulter :

* État initial.  
* Opération exécutée.  
* État final.

L'objectif est de rendre compréhensible le mécanisme de réorganisation du tas.

## **9.6. Exigence d'implémentation**

Le tas binaire minimum devra être développé manuellement en TypeScript.

Les opérations principales devront être implémentées sans utiliser une bibliothèque qui réalise automatiquement la structure de données demandée.

L'implémentation devra notamment exposer :

* insert()  
* extractMin()  
* decreaseKey()  
* heapifyUp()  
* heapifyDown()

Les tests devront vérifier les invariants du tas après chaque opération.

# **10\. MODULE 07 — ANALYTICS CENTER**

## **10.1. Objectif**

Présenter les indicateurs de fonctionnement de l'algorithme dans un tableau de bord dynamique.

## **10.2. Cartes KPI**

Afficher :

**Distance finale :** distance calculée entre la source et la destination, lorsque celle-ci est définie.

**Sommets traités :** nombre de sommets définitivement extraits ou traités selon l'algorithme.

**Arêtes examinées :** nombre d'arêtes parcourues lors des opérations de relaxation.

**Relaxations réussies :** nombre de fois où une distance a été améliorée.

**Taille actuelle du tas :** nombre d'éléments présents dans le tas minimum.

**Temps d'exécution :** durée mesurée du calcul, distincte du temps de l'animation.

**Nombre d'itérations :** nombre de passages effectués par Bellman-Ford.

Les indicateurs devront respecter les particularités de chaque algorithme.

## **10.3. Graphiques**

Prévoir les visualisations suivantes :

1. Évolution de la taille du tas.  
2. Nombre de relaxations par étape.  
3. Évolution des distances.  
4. Progression de l'exploration.  
5. Comparaison des temps d'exécution.  
6. Répartition des états des sommets.

Les graphiques devront être interactifs et disposer d'infobulles.

## **10.4. Heatmap**

Une carte de chaleur pourra représenter :

* Les zones explorées.  
* Les intersections fréquemment examinées.  
* Les zones traversées par le chemin final.

La heatmap devra utiliser les événements réels de la simulation.

## **10.5. Complexité**

L'application devra afficher une indication théorique de la complexité.

Pour Dijkstra avec un tas binaire :

O((V \+ E) log V)

Pour Bellman-Ford :

O(V × E)

L'interface devra permettre d'afficher les valeurs V et E correspondant au graphe utilisé.

Elle ne devra pas présenter la complexité théorique comme une mesure directe du temps d'exécution.

# **11\. MODULE 08 — PLAYBACK CONTROL**

## **11.1. Objectif**

Permettre de naviguer librement dans l'exécution d'un algorithme.

## **11.2. Commandes**

Prévoir :

* Play.  
* Pause.  
* Previous.  
* Next.  
* Restart.  
* Speed.

## **11.3. Vitesses**

Proposer :

* 0,5x.  
* 1x.  
* 2x.  
* 4x.

La vitesse modifiera la durée d'affichage des événements, sans modifier le calcul.

## **11.4. Timeline**

Afficher une barre de progression indiquant :

* Position actuelle.  
* Nombre total d'événements.  
* Temps écoulé dans l'animation.  
* Temps restant estimé pour la lecture.

L'utilisateur pourra sélectionner directement une étape.

## **11.5. Relecture**

L'exécution devra pouvoir être rejouée sans relancer nécessairement le calcul.

L'application conservera un historique des états nécessaires à la reconstruction des vues.

Les opérations de navigation ne devront jamais altérer le résultat final.

# **12\. MODULE 09 — ALGORITHM COMPARISON**

## **12.1. Objectif**

Comparer Dijkstra et Bellman-Ford dans un environnement commun.

## **12.2. Présentation**

Créer une interface à deux colonnes :

* Colonne gauche : Dijkstra.  
* Colonne droite : Bellman-Ford.

Chaque côté disposera de :

* Visualisation du graphe.  
* État des distances.  
* Nombre d'opérations.  
* Résultats.  
* Contrôles de lecture.

## **12.3. Synchronisation**

Les deux algorithmes devront pouvoir être exécutés sur le même graphe et avec la même source.

Les animations pourront être synchronisées ou indépendantes.

Une synchronisation ne devra pas imposer artificiellement les mêmes durées de calcul.

## **12.4. Comparaison des résultats**

Afficher :

* Distances obtenues.  
* Chemins obtenus.  
* Temps de calcul mesuré.  
* Nombre de relaxations.  
* Nombre d'opérations.  
* Nombre d'étapes.

## **12.5. Cas de poids négatifs**

Sur un graphe comportant des poids négatifs :

* Dijkstra devra signaler que les hypothèses de validité ne sont pas respectées.  
* Bellman-Ford devra calculer les distances lorsqu'aucun cycle négatif accessible ne compromet le résultat.  
* La détection d'un cycle négatif devra être représentée explicitement.

Il ne faudra pas présenter systématiquement une comparaison de deux résultats numériques lorsque l'un des algorithmes ne garantit pas leur correction.

# **13\. MODULE 10 — TRAFFIC SIMULATION**

## **13.1. Objectif**

Ajouter une couche de simulation du trafic urbain.

## **13.2. États**

Prévoir trois niveaux :

* Circulation fluide.  
* Circulation modérée.  
* Circulation congestionnée.

Les rues seront représentées respectivement en vert, jaune et rouge.

## **13.3. Données**

Dans la première version, les données seront simulées.

Chaque segment routier pourra recevoir :

* Un niveau de congestion.  
* Une vitesse simulée.  
* Une pénalité de déplacement.  
* Un état de circulation.

## **13.4. Effet sur le routage**

Prévoir un mode optionnel de routage tenant compte des coûts de déplacement simulés.

Le poids utilisé pour ce routage devra être distinct du poids pédagogique d'origine.

Une modification du trafic ne devra pas modifier silencieusement le graphe du sujet.

# **14\. MODULE 11 — ENVIRONNEMENT DYNAMIQUE**

## **14.1. Jour et nuit**

Prévoir une transition entre deux environnements.

Le mode nuit pourra activer :

* Éclairage urbain.  
* Phares.  
* Ambiance sombre.  
* Éclairage des bâtiments.

## **14.2. Météo**

Prévoir, en fonctionnalité secondaire :

* Pluie.  
* Brouillard.  
* Neige.

Ces effets seront simulés.

La météo ne devra pas influencer les calculs algorithmiques tant qu'un modèle de coût spécifique n'aura pas été défini.

## **14.3. Sons**

Prévoir :

* Son moteur.  
* Clignotants.  
* Freinage.  
* Ambiance urbaine.

Utiliser Howler.js ou une solution équivalente.

Les sons devront être désactivables et le volume réglable.

Les fichiers audio devront être libres de droits ou correctement licenciés.

# **15\. MODULE 12 — PRESENTATION MODE**

## **15.1. Objectif**

Fournir un environnement dédié aux démonstrations.

Cet espace doit permettre de lancer les scénarios sans devoir configurer manuellement tous les paramètres à chaque utilisation.

## **15.2. Scénarios intégrés**

### **Scénario 1 — Dijkstra sur le graphe A**

* Chargement du graphe A.  
* Sélection de la source a.  
* Lancement de Dijkstra.  
* Visualisation du tas.  
* Visualisation des relaxations.  
* Reconstruction du chemin.  
* Affichage des résultats.

Résultats attendus :

| Sommet | Distance | Chemin |
| ----- | ----- | ----- |
| a | 0 | a |
| b | 5 | a → b |
| c | 2 | a → c |
| d | 5 | a → c → d |
| e | 7 | a → c → d → f → e |
| f | 6 | a → c → d → f |
| g | 9 | a → c → d → f → e → g |

### **Scénario 2 — Limites de Dijkstra**

* Chargement du graphe B.  
* Affichage des poids négatifs.  
* Tentative de lancement de Dijkstra.  
* Présentation d'un avertissement.  
* Illustration d'une exécution classique incorrecte si le mode pédagogique l'autorise.

Le système devra expliquer que le problème vient de l'absence de garantie de correction en présence de poids négatifs.

### **Scénario 3 — Bellman-Ford sur le graphe B**

* Chargement du graphe B.  
* Sélection de la source 0\.  
* Exécution des passages.  
* Visualisation des relaxations.  
* Vérification finale.

Résultats attendus :

| Sommet | Distance | Chemin |
| ----- | ----- | ----- |
| 0 | 0 | 0 |
| 1 | 4 | 0 → 2 → 1 |
| 2 | 7 | 0 → 2 |
| 3 | 5 | 0 → 2 → 3 |

### **Scénario 4 — Comparaison**

* Exécution parallèle des algorithmes.  
* Présentation des résultats.  
* Affichage des différences.  
* Comparaison des opérations.

### **Scénario 5 — Cycle négatif**

* Chargement d'un graphe comportant un cycle négatif accessible.  
* Exécution de Bellman-Ford.  
* Visualisation des passages.  
* Détection du cycle.  
* Affichage d'une alerte.

## **15.3. Mode plein écran**

Le mode soutenance devra :

* Masquer les éléments inutiles.  
* Agrandir la zone de visualisation.  
* Conserver les commandes essentielles.  
* Permettre une navigation simple entre scénarios.  
* Afficher des explications contextuelles.

## **15.4. Mode jury**

Prévoir une possibilité de modifier un graphe pendant une démonstration.

Toute modification devra être validée avant d'être intégrée à une nouvelle exécution.

## **15.5. Mode défi**

Permettre à l'utilisateur de sélectionner un sommet ou une arête et de demander une explication contextuelle :

* Pourquoi cette distance a-t-elle changé ?  
* Pourquoi ce sommet a-t-il été extrait ?  
* Pourquoi cette relaxation a-t-elle échoué ?  
* Pourquoi Bellman-Ford est-il nécessaire ici ?

Les réponses devront provenir des données et des événements réels de l'exécution. Une réponse explicative ne devra jamais inventer une opération qui n'a pas eu lieu.

## **15.6. Mode de secours**

Prévoir des scénarios locaux préchargés et une possibilité de démonstration de secours.

La vidéo de secours éventuelle devra être identifiée comme un enregistrement, et non comme une exécution en direct.

# **16\. MODULE 13 — RAPPORT PDF**

## **16.1. Objectif**

Permettre d'exporter les résultats d'une exécution.

## **16.2. Contenu**

Le PDF devra comporter :

* Nom du graphe.  
* Algorithme utilisé.  
* Source.  
* Destination éventuelle.  
* Date de l'exécution.  
* Résultats.  
* Distances.  
* Prédécesseurs.  
* Chemins.  
* Statistiques.  
* Complexité théorique.  
* Graphiques pertinents.

Le document devra avoir une mise en page professionnelle.

L'export devra pouvoir être déclenché depuis l'espace Analytics Center.

# **17\. ARCHITECTURE TECHNIQUE**

## **17.1. Stack recommandée**

| Couche | Technologie |
| ----- | ----- |
| Framework | Next.js |
| Langage | TypeScript |
| Interface | React |
| Styles | Tailwind CSS |
| Composants | Bibliothèque UI personnalisable |
| Cartographie | MapLibre GL JS |
| Rendu 3D | Three.js |
| Graphe | Cytoscape.js ou D3.js |
| Animations | Framer Motion |
| Graphiques | Recharts |
| Audio | Howler.js |
| PDF | jsPDF |
| Tests unitaires | Vitest |
| Tests navigateur | Playwright |
| Gestion de version | Git / GitHub |

L'agence pourra proposer des alternatives, à condition de justifier les changements et de préserver les exigences fonctionnelles.

## **17.2. Architecture logique**

Séparer l'application en quatre couches.

### **Couche 1 — Interface utilisateur**

Responsable de :

* Navigation.  
* Affichage.  
* Interactions.  
* Contrôles.  
* Tableaux.  
* Graphiques.  
* Panneaux.

### **Couche 2 — Visualisation**

Responsable de :

* Rendu du graphe.  
* Animation du tas.  
* Animation du taxi.  
* Cartographie.  
* Synchronisation visuelle.  
* Timeline.

### **Couche 3 — Moteur algorithmique**

Responsable de :

* Structures de données.  
* Tas binaire.  
* Dijkstra.  
* Bellman-Ford.  
* Reconstruction des chemins.  
* Détection des cycles négatifs.  
* Génération des événements.

### **Couche 4 — Gestion des données**

Responsable de :

* Graphes prédéfinis.  
* Graphes personnalisés.  
* Scénarios.  
* Historique.  
* Paramètres.  
* Importation et exportation.

## **17.3. Principe d'indépendance**

Le moteur algorithmique devra pouvoir fonctionner sans la carte, sans Three.js et sans l'interface graphique.

Il devra être testable indépendamment.

La visualisation recevra les événements du moteur et les transformera en animations.

Cette séparation est indispensable pour éviter qu'un problème graphique altère le résultat du calcul.

# **18\. MODÈLE DE DONNÉES**

## **18.1. Graphe**

Un graphe devra contenir :

* Identifiant.  
* Nom.  
* Type.  
* Liste des sommets.  
* Liste des arêtes.  
* Métadonnées.  
* Coordonnées facultatives.

## **18.2. Sommet**

Chaque sommet devra posséder :

* Identifiant unique.  
* Libellé.  
* Position graphique.  
* Coordonnées géographiques facultatives.  
* Métadonnées facultatives.

## **18.3. Arête**

Chaque arête devra posséder :

* Identifiant.  
* Sommet source.  
* Sommet destination.  
* Poids numérique.  
* Sens.  
* Métadonnées facultatives.

Les graphes devront prendre en charge les structures orientées et non orientées.

## **18.4. Événement algorithmique**

Chaque événement devra contenir au minimum :

* Identifiant.  
* Numéro d'étape.  
* Type d'événement.  
* Sommet concerné.  
* Arête concernée.  
* Ancienne distance.  
* Nouvelle distance.  
* État des prédécesseurs si nécessaire.  
* État du tas si nécessaire.  
* Message explicatif.

L'agence devra définir un format d'événement stable permettant de synchroniser toutes les visualisations.

# **19\. STRUCTURE DU PROJET**

Organisation recommandée :

```
dijkstra-city/
│
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── city-explorer/
│   │   ├── graph-laboratory/
│   │   ├── algorithm-studio/
│   │   ├── heap-visualizer/
│   │   ├── analytics/
│   │   ├── comparison/
│   │   ├── scenarios/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── ui/
│   │   ├── graph/
│   │   ├── map/
│   │   ├── taxi/
│   │   ├── heap/
│   │   ├── charts/
│   │   └── controls/
│   │
│   ├── engine/
│   │   ├── heap/
│   │   ├── dijkstra/
│   │   ├── bellman-ford/
│   │   ├── path-reconstruction/
│   │   └── events/
│   │
│   ├── visualization/
│   │   ├── graph/
│   │   ├── heap/
│   │   ├── map/
│   │   └── animation/
│   │
│   ├── data/
│   │   ├── graphs/
│   │   └── scenarios/
│   │
│   ├── services/
│   │   ├── storage/
│   │   ├── map/
│   │   └── export/
│   │
│   ├── hooks/
│   ├── types/
│   ├── utils/
│   └── styles/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── public/
│   ├── models/
│   ├── textures/
│   ├── sounds/
│   └── images/
│
├── docs/
├── package.json
└── README.md
```

# **20\. EXIGENCES DE PERFORMANCE ET DE QUALITÉ**

## **20.1. Performance**

Objectifs de référence :

* Chargement initial optimisé.  
* Interface réactive.  
* Animation fluide.  
* Gestion raisonnable de la mémoire.  
* Chargement progressif des ressources 3D.  
* Réduction des recalculs inutiles.  
* Séparation des calculs intensifs de l'interface lorsque nécessaire.

La cible de 60 FPS devra être mesurée sur un environnement matériel défini. Elle ne devra pas être promise sans test.

## **20.2. Compatibilité**

Navigateurs visés :

* Chrome.  
* Firefox.  
* Edge.  
* Safari.

Systèmes :

* Windows.  
* Linux.  
* macOS.

La priorité de validation sera l'expérience desktop, avec une adaptation tablette et mobile.

## **20.3. Accessibilité**

Prévoir :

* Navigation clavier.  
* Contrastes suffisants.  
* Textes lisibles.  
* États compréhensibles sans dépendre uniquement des couleurs.  
* Alternatives textuelles.  
* Respect des bonnes pratiques WCAG 2.1 AA.

## **20.4. Sécurité**

L'application devra :

* Valider les fichiers importés.  
* Limiter les entrées invalides.  
* Éviter les injections.  
* Contrôler les ressources externes.  
* Ne pas exécuter de contenu provenant directement d'un fichier JSON.  
* Protéger les paramètres et les données locales.

# **21\. PLAN DE TESTS ET VALIDATION**

## **21.1. Tests du tas binaire**

Tester :

* Insertion dans un tas vide.  
* Insertion de plusieurs éléments.  
* Extraction du minimum.  
* Plusieurs extractions successives.  
* Diminution d'une priorité.  
* Échange entre parent et enfant.  
* Réorganisation après suppression.  
* Gestion des priorités égales.

Après chaque opération, vérifier :

* La propriété de tas minimum.  
* La cohérence entre tableau et arbre.  
* L'absence d'éléments dupliqués non autorisés.

## **21.2. Tests Dijkstra**

Tester :

* Graphe vide.  
* Graphe à un sommet.  
* Graphe connecté.  
* Graphe non connecté.  
* Plusieurs chemins possibles.  
* Poids nuls.  
* Poids positifs.  
* Poids négatifs refusés ou explicitement signalés.

Vérifier les distances du graphe A.

## **21.3. Tests Bellman-Ford**

Tester :

* Graphe à poids positifs.  
* Graphe à poids négatifs.  
* Sommets inaccessibles.  
* Cycle négatif accessible.  
* Cycle négatif inaccessible depuis la source.  
* Arrêt anticipé.  
* Reconstruction du chemin.

Vérifier les résultats du graphe B.

## **21.4. Tests d'intégration**

Vérifier que :

* Le moteur transmet correctement les événements.  
* Le graphe reflète les événements.  
* Le tas représente le véritable état du moteur.  
* Les tableaux sont synchronisés.  
* Les KPI utilisent les bonnes données.  
* Le taxi reçoit le bon itinéraire.  
* Les contrôles temporels ne modifient pas les résultats.

## **21.5. Tests de bout en bout**

Réaliser les parcours suivants :

1. Ouvrir l'application.  
2. Charger le graphe A.  
3. Sélectionner la source.  
4. Exécuter Dijkstra.  
5. Observer le tas.  
6. Parcourir les étapes.  
7. Consulter les résultats.  
8. Rejouer l'exécution.  
9. Charger le graphe B.  
10. Tester la gestion des poids négatifs.  
11. Exécuter Bellman-Ford.  
12. Comparer les résultats.  
13. Exporter les données.

# **22\. CRITÈRES DE LIVRAISON**

La livraison ne sera considérée comme conforme que si les éléments suivants sont disponibles.

## **Produit**

* Application fonctionnelle.  
* Navigation complète.  
* Interface cohérente.  
* Graphes prédéfinis.  
* Éditeur de graphes.  
* Moteur Dijkstra.  
* Moteur Bellman-Ford.  
* Tas binaire manuel.  
* Visualisations synchronisées.  
* Contrôles temporels.  
* Dashboard.  
* Mode soutenance.  
* Comparaison.

## **Qualité**

* Tests unitaires.  
* Tests d'intégration.  
* Tests de navigation.  
* Vérification des résultats de référence.  
* Absence de bug bloquant.  
* Documentation technique.

## **Livraison technique**

* Code source complet.  
* Dépôt Git.  
* Instructions d'installation.  
* Fichier de configuration d'exemple.  
* Procédure de lancement.  
* Documentation des composants.  
* Documentation des algorithmes.  
* Procédure de construction et de déploiement.

# **23\. PLANNING DE RÉALISATION RECOMMANDÉ**

Le planning initial de huit semaines pourra être adapté après estimation technique.

| Phase | Durée indicative | Livrable |
| ----- | ----- | ----- |
| 1\. Cadrage UX/UI | 1 semaine | Maquettes et design system |
| 2\. Architecture | 2 à 3 jours | Architecture et modèles de données |
| 3\. Moteur algorithmique | 1 semaine | Tas, Dijkstra, Bellman-Ford |
| 4\. Graph Laboratory | 1 semaine | Éditeur et gestion des graphes |
| 5\. Visualisation algorithmique | 1 semaine | Graphe, tas et timeline |
| 6\. Cartographie et taxi | 1 à 2 semaines | Environnement urbain |
| 7\. Analytics et comparaison | 1 semaine | Dashboard et comparaison |
| 8\. Mode soutenance | 3 à 5 jours | Scénarios prédéfinis |
| 9\. Tests et optimisation | 1 semaine | Version stabilisée |
| 10\. Livraison | 2 à 3 jours | Version finale et documentation |

Les travaux pourront être conduits en parallèle lorsque les interfaces entre modules auront été définies.

# **24\. EXIGENCES DE PILOTAGE ET DE COLLABORATION**

L'agence devra désigner :

* Un responsable technique.  
* Un responsable UX/UI.  
* Un responsable frontend.  
* Un responsable moteur algorithmique.  
* Un responsable visualisation 3D.  
* Un responsable qualité.

Une personne pourra assumer plusieurs fonctions selon la taille de l'équipe.

Chaque phase devra produire un livrable vérifiable.

Les changements de périmètre devront être documentés.

Les démonstrations intermédiaires devront être organisées à la fin des phases majeures.

Le client devra pouvoir suivre l'évolution du produit à travers le dépôt Git, les versions de démonstration et les comptes rendus techniques.

# **25\. PRIORISATION FINALE**

L'agence devra respecter l'ordre de priorité suivant.

**Priorité 1 — Fondations scientifiques**

* Modèle de graphe.  
* Tas binaire.  
* Dijkstra.  
* Bellman-Ford.  
* Génération des événements.  
* Tests de correction.

**Priorité 2 — Expérience algorithmique**

* Graph Laboratory.  
* Algorithm Studio.  
* Heap Visualizer.  
* Timeline.  
* Tableau des distances.  
* Reconstruction des chemins.

**Priorité 3 — Expérience visuelle**

* Identité graphique.  
* Dashboard.  
* Analytics.  
* Animations.  
* Comparaison.

**Priorité 4 — Environnement urbain**

* Carte.  
* Bâtiments.  
* Taxi.  
* Caméras.  
* Synchronisation des déplacements.

**Priorité 5 — Fonctionnalités avancées**

* Trafic.  
* Jour et nuit.  
* Sons.  
* Météo.  
* PDF.  
* Mode défi.

La qualité des fondations doit être validée avant d'investir massivement dans les fonctionnalités secondaires.

# **26\. CONDITIONS DE CONFORMITÉ FINALE**

L'agence devra considérer les exigences de ce document comme une base contractuelle de conception et de réalisation.

Toute fonctionnalité annoncée comme terminée devra être :

1. Implémentée.  
2. Testée.  
3. Démontrable.  
4. Documentée.  
5. Conforme au comportement spécifié.

Les éléments graphiques ne pourront pas être considérés comme une preuve de fonctionnement algorithmique.

Les résultats affichés devront provenir du moteur de calcul.

Les simulations devront être distinguées des données réelles.

Les limitations connues devront être communiquées au client.

**L'objectif final est de livrer Dijkstra City comme un véritable produit logiciel interactif, robuste, cohérent, techniquement défendable et visuellement remarquable.**

---

## **FIN DU CAHIER DES CHARGES**

**Dijkstra City — Urban Routing & Algorithm Visualization**

Document de spécifications destiné à la consultation et à la réalisation par une agence de développement logiciel.

# **2\. Décisions techniques complémentaires du cabinet**

Le cahier ci-dessus constitue la base de consultation. Avant de le transmettre à une agence, je fixe également cinq arbitrages importants qui éviteront des erreurs de conception.

| Arbitrage | Décision recommandée |
| ----- | ----- |
| Moteur algorithmique | TypeScript indépendant de React |
| Visualisation du graphe | Cytoscape.js pour commencer |
| Carte | MapLibre GL JS |
| Objets et animations 3D | Three.js |
| Historique d'exécution | Événements déterministes et états reproductibles |

## **3\. Les cinq points sur lesquels nous serons particulièrement exigeants**

**1\. Le moteur doit être le maître de l'exécution.** L'interface ne doit jamais inventer une relaxation ou déplacer artificiellement un sommet pour produire une animation.

**2\. La visualisation du tas doit être authentique.** Elle doit refléter les opérations du véritable tas utilisé par Dijkstra, et non une structure reconstruite indépendamment pour faire joli.

**3\. Le taxi doit avoir un itinéraire cohérent.** Il faut distinguer le chemin dans un graphe pédagogique et un itinéraire routier géographique réel. Une correspondance entre les deux devra être explicitement définie.

**4\. La carte 3D ne doit pas compromettre les performances.** Le projet devra fonctionner progressivement, même sur une machine disposant de ressources graphiques limitées.

**5\. Le mode soutenance doit fonctionner hors ligne pour les scénarios essentiels.** La démonstration ne doit pas dépendre de la disponibilité d'un service cartographique externe.

## **4\. Notre recommandation de réalisation**

Décision stratégique

Je recommande de ne pas commencer par développer toute la carte de Dakar et le taxi 3D.

La première version fonctionnelle devra déjà permettre de charger le graphe A, exécuter Dijkstra, afficher chaque opération du tas, suivre les relaxations, naviguer dans l'exécution et obtenir les distances finales.

C'est sur cette fondation que nous construirons l'expérience urbaine.

**Le premier jalon de validation de l'agence sera donc un prototype fonctionnel du moteur algorithmique associé à une interface de visualisation aboutie.** Une fois ce jalon accepté, nous pourrons investir dans la carte, le taxi et les effets 3D sans risquer de construire une belle démonstration autour d'un moteur incorrect.


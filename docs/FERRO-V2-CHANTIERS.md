# FERRO V2 — suivi des quatre chantiers

Branche de travail : `ferro-v2-chantiers` (dérivée de `ferro-v2`).
La branche publiée `main` n'est pas modifiée.

## État constaté dans le code de départ

### Chantier 2 — Souplesse adaptée à la personne et à son environnement
- Le profil mémorise l'âge, le niveau, la fréquence, les zones sensibles, la préférence de variété et la disponibilité d'un mur / d'un espace dégagé.
- Le choix « Sans mur / espace limité » retire l'écart au mur ; les zones sensibles et les restrictions d'âge sont filtrées avant la sélection des mouvements.
- Trois modes sont présents : choix automatique, routine évolutive et séances variées.
- Les durées sont calculées à partir des durées réelles des mouvements et des transitions.
- À contrôler en situation réelle : les séances compactes doivent rester faisables au sol, sans mobilier ni grande largeur, notamment pour les personnes qui s'entraînent dehors.

### Chantier 3 — Coach kangourou : début, pendant et fin
- Le coach dispose de poses propres au contexte, d'une mémoire courte des phrases et d'une cadence volontairement espacée.
- Pendant la musculation, il réagit au démarrage, aux transitions, au RPE élevé, à la fatigue répétée et à la fin.
- Des messages de repos et de retour après interruption existent.
- À contrôler : vérifier que le message de fin est visible une seule fois, qu'il ne se répète pas à chaque rendu, et qu'aucune intervention ne masque les commandes de séance.

### Chantier 4 — Adaptation au niveau, aux progrès et à la fatigue
- L'historique compare des séries comparables (charge / e1RM ou répétitions au poids du corps) et évite de comparer deux métriques différentes.
- Une amélioration, une variation isolée et une baisse répétée sont distinguées.
- Le RPE récent sert à repérer une accumulation d'effort et à suggérer davantage de récupération plutôt qu'une hausse automatique de charge.
- À contrôler : absence de conseil automatique d'augmenter la charge en cas de fatigue, et absence de conclusion à partir d'une seule mauvaise séance.

### Chantier 5 — Vérifications anti-bugs et non-régression
- Les données sont stockées localement ou synchronisées selon le mode disponible ; export/import JSON et export CSV sont présents.
- Les données utilisateur ne doivent jamais être écrasées par une valeur d'exemple ou par une initialisation de profil.
- La version historique est conservée dans sa branche dédiée.
- Les scénarios ci-dessous constituent la recette à exécuter sur téléphone avant toute publication.

## Recette de non-régression

### Souplesse
1. Créer un programme avec « Sans mur / espace limité » : aucun mouvement « Jambes écartées au mur » ne doit apparaître.
2. Refaire le même test avec mur et espace : le mouvement peut être proposé si l'objectif et les zones sensibles le permettent.
3. Activer une zone sensible : aucun exercice qui sollicite cette zone ne doit apparaître, y compris dans les variantes.
4. Choisir « Routine évolutive » : les exercices de base restent stables d'une séance à l'autre.
5. Choisir « Séances variées » : la sélection varie sans contourner les restrictions d'âge, de matériel ou de zones sensibles.
6. Tester un profil débutant et un profil avancé ; les temps de tenue et la durée doivent rester cohérents.
7. Terminer une séance, fermer/réouvrir l'application : la progression et les tests restent présents.

### Coach
1. Démarrer une séance vide puis ajouter un exercice : aucun message ne doit annoncer à tort une série terminée.
2. Valider une première série : message de démarrage / encouragement adapté.
3. Enchaîner plusieurs séries avec RPE faible : cadence discrète, pas de message à chaque validation.
4. Saisir plusieurs RPE élevés : conseil de récupération, jamais d'incitation à augmenter la charge.
5. Passer à un autre exercice : annonce correcte du prochain exercice.
6. Terminer toutes les séries : bilan de fin cohérent, sans doublon.
7. Désactiver le coach dans les réglages : aucun message ni mascotte contextuelle ne doit rester dans la séance.

### Progression et fatigue
1. Comparer deux séances avec même exercice, même type de mesure : progrès reconnu si l'amélioration est significative.
2. Comparer une seule séance en baisse : signaler une variation ponctuelle, sans dramatiser.
3. Comparer plusieurs séances en baisse : proposer de vérifier récupération, sommeil et charge.
4. Passer du poids du corps à une charge externe : ne pas comparer des métriques incompatibles.
5. Absence d'historique : aucun diagnostic de stagnation ou de baisse.

### Données et affichage
1. Exporter le JSON, le réimporter dans un profil de test et vérifier séances, programmes, mensurations, activités, réglages et souplesse.
2. Importer un JSON invalide : message explicite, données existantes inchangées.
3. Annuler une suppression : aucune perte de données.
4. Vérifier les vues sur petit écran Android, clavier ouvert, mode hors ligne et après actualisation.
5. Vérifier que les préférences et la progression survivent à la fermeture complète de l'application.

## Règle de validation

Un scénario est « validé » uniquement après exécution sur l'application. La lecture du code permet de repérer une protection ou une fonction, mais ne remplace pas un test réel sur Android. Ne pas annoncer la V2 comme entièrement testée tant que cette recette n'a pas été exécutée.


## Mise à jour du 15 décembre 2026

- Correction du coach : la fin de séance est désormais prioritaire dès que toutes les séries sont validées.
- Protection du stockage local : un JSON local illisible ou un stockage inaccessible déclenche une alerte et bloque l'écrasement silencieux ; l'export incomplet est bloqué tant qu'une sauvegarde valide n'a pas été réimportée.
- Contrôles automatisés : scripts intégrés syntaxiquement valides, ressources locales présentes, garde-fous du coach et des sauvegardes vérifiés ; scénarios isolés de filtrage souplesse exécutés par le checker.
- GitHub Actions : contrôle statique exécuté avec succès sur le commit `6200ff480576d339c6780af7df0fbf83a6c54beb`.
- Cache PWA incrémenté pour que le navigateur récupère les fichiers mis à jour lors du déploiement de cette branche.

**Limites restantes :** les tests automatisés sont des contrôles statiques et des scénarios isolés. Ils ne simulent pas une vraie séance complète dans Chrome Android, le GPS, les permissions, le stockage réel du téléphone ni le comportement hors ligne. La branche n'est pas publiée et aucun changement n'a été fusionné dans la branche de production.

## Mise à jour complémentaire — 15 décembre 2026

### Coach de séance
- La priorité des conseils a été rééquilibrée : après les signaux de fatigue et les comparaisons de progression, le coach annonce ensuite le changement d'exercice. Il évite ainsi de masquer une information utile par une transition générique.
- Un état « stable » dispose maintenant de formulations dédiées : le coach valorise la consolidation sans pousser à augmenter la charge.
- La fin de séance reste prioritaire dès que toutes les séries sont terminées.

### Progression et fatigue
- L'ordre de décision distingue explicitement fatigue élevée, baisse répétée, baisse isolée, progrès, stabilité et transition.
- Les comparaisons continuent de séparer charge/e1RM et répétitions au poids du corps ; une métrique incompatible ne déclenche pas de diagnostic.
- Aucun automatisme ne force une hausse de charge.

### Mascotte
- Les trois stades XP (base, entraîné, confirmé) ont désormais des styles visuels explicites.
- Les transitions visuelles sont douces et désactivées lorsque le système Android demande une réduction des animations.
- Les quatre variantes de morphologie déjà présentes sont contrôlées automatiquement par le checker.

### Audit et validation automatisée
- Le checker vérifie maintenant les priorités du coach, les états stable/progrès/fatigue, les métriques comparables, les stades visuels, les quatre fichiers SVG, la préférence de variété et la version du cache PWA.
- GitHub Actions : le contrôle statique sur le commit `9c049d44bbdd6c4be8f47cb52c176f029b8c924b` est terminé avec succès.
- La branche `ferro-v2-chantiers` reste distincte de `ferro-v2` ; la PR #75 est ouverte et non fusionnée.

**À ne pas confondre avec une validation terrain :** aucun test réel sur Android, aucune séance complète jouée, et aucun test de GPS, permissions ou fonctionnement hors ligne sur téléphone n'ont été exécutés ici. Ces vérifications restent à faire avant publication.

### Audit complémentaire — comparaisons de performances (15 décembre 2026)
- Ajout de huit scénarios comportementaux automatisés sur la fonction réelle de comparaison : progression avec charge, stabilité, baisse isolée, répétitions au poids du corps, changement de métrique, baisse répétée, absence d'historique et nombre insuffisant de séries.
- Les scénarios vérifient que le diagnostic reste neutre lorsque les données ne sont pas comparables ou insuffisantes.
- La logique existante conserve des seuils prudents : progrès à partir de +2,5 %, variation ponctuelle à partir de -5 %, et baisse répétée uniquement lorsque deux comparaisons successives reculent d'au moins 3 %.
- La lecture du code confirme que le coach donne priorité aux signaux de fatigue avant les messages de progrès et ne formule pas de recommandation automatique d'augmentation de charge.
- Commit de tests : `cf359ab50a46c0c47c7c05d96d9213f2b05a0380`.
- **GitHub Actions confirmé :** le workflow `FERRO V2 checks` a terminé avec succès sur le commit `f92f778135196a38a6a50ebe1307e0f47fd88759` (run 49546675353). Les logs confirment explicitement `Comparaisons de performances : 8 scénarios comportementaux réussis`, `Souplesse : 7 scénarios de filtrage réussis` et la validation syntaxique/ressources. 
- **Limite restante :** tests automatisés du calcul uniquement ; les performances réelles et la pertinence des conseils doivent encore être validées sur Android avec des séances d'essai.

### Audit du coach kangourou pendant les séances (15 décembre 2026)
- Ajout de dix scénarios comportementaux exécutés sur les fonctions réelles du coach et du message de fin de repos.
- Cas couverts : accueil au démarrage, respect de la désactivation, séance fermée, effort ponctuel élevé, fatigue répétée prioritaire sur le progrès, encouragement en cas de progrès, transition entre exercices, fin de séance, silence entre interventions et annonce du prochain exercice à la fin du repos.
- **GitHub Actions confirmé :** run 49546675353 terminé avec succès. Les logs affichent « Coach kangourou : 10 scénarios comportementaux réussis », « Comparaisons de performances : 8 scénarios comportementaux réussis » et « Souplesse : 7 scénarios de filtrage réussis ».
- Ces tests valident les règles de décision et les messages, pas encore leur rendu visuel, leur fréquence perçue ni leur pertinence pendant une vraie séance sur Android.


### Audit du générateur de programmes — 15 décembre 2026
- Correction du filtre de matériel : la barre de traction est désormais reconnue comme équipement permettant les exercices qui en dépendent, sans autoriser à tort les machines de salle.
- Correction complémentaire de la sélection combinée : plusieurs équipements choisis (par exemple salle + kettlebell) sont pris en compte ensemble.
- Ajout de contrôles sur 240 profils générés couvrant les niveaux débutant/intermédiaire/confirmé, les objectifs, les fréquences de 2 à 6 séances et huit configurations de matériel.
- Les contrôles vérifient la fréquence générée, le nombre maximal d'exercices selon le niveau, l'absence de doublons dans une séance, la compatibilité des exercices avec le matériel et la reproductibilité à graine identique.
- **GitHub Actions confirmé sur le commit `f0b39575a22a12ee3e5b8c904aaca128fa980e81` :** run 49550597211 réussi ; les logs confirment les 240 profils, les 10 scénarios du coach, les 8 scénarios de comparaison, les 7 scénarios de souplesse et les 5 contrôles de préférences.
- **Contrôle de syntaxe confirmé :** run 49550597352 réussi sur le même commit.
- Ces validations sont automatisées et ne remplacent pas une vérification visuelle et fonctionnelle sur un téléphone Android.

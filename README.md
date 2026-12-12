# Ferro

Suivi sportif : carnet de musculation installable sur téléphone (application web / PWA), sans compte ni serveur.

## Fonctionnalités

Même code que l'artefact Claude « Ferro vierge » :

- **Séances, historique, records et programme** (supersets, courbes, 1RM estimé), **poids et mensurations**, **chrono** de repos et **Tabata**.
- **Bibliothèque de plus de 130 exercices** (salle, haltères, élastiques, poids du corps) avec muscles principaux (1 point par série) et secondaires (½ point).
- **Mon programme pour les nuls** : programme généré selon le profil, l'objectif, le niveau, les jours et le matériel.
- **Coach intégré** : carte du corps sur 7 jours, muscle oublié, exercice qui stagne, échauffement calculé, ressenti (RPE), bilan du mois en image.
- **Échauffement mobilité guidé** : au début de chaque séance, une routine de 6 à 9 min (bloc commun + mouvements push, pull, legs ou haut du corps) avec minuteur, consignes et point clé ; désactivable dans les réglages.
- **Souplesse** : objectifs (grand écart facial ou antéro-postérieur, toucher ses orteils, squat profond, épaules, dos et posture, kicks hauts), programme adapté à l'âge, au niveau et aux zones sensibles, tests de progrès toutes les 2 semaines, explications « Comprendre » et règles pour bien s'étirer, avec Ferro la mascotte.
- **Ferro, la mascotte** : un disque de fonte animé, avec une tenue par activité (muscu, course, vélo, natation, CrossFit, souplesse, échauffement) et une pose par situation (accueil, record, fin de séance, repos, retour après une pause) ; désactivable dans les réglages.
- **Onglets personnalisables** (appui long), **5 langues**, **thèmes** de couleurs, autres sports (course, vélo, natation, import de montre).
- **Données** : sauvegarde/restauration JSON, export CSV.

L'ancienne version codée à la main est conservée dans la branche `ancienne-version`.

Les données restent dans le navigateur de l'appareil (`localStorage`). Utilise la sauvegarde JSON pour les transférer d'un appareil à l'autre, ou depuis l'artefact Claude « Ferro ».

## Lancer en local

```sh
python3 -m http.server 8000
```

Puis ouvre <http://localhost:8000>. (Ouvrir `index.html` directement fonctionne aussi, mais sans le mode hors ligne.)

## Installer sur le téléphone

1. Héberge le dossier en HTTPS, par exemple avec GitHub Pages : *Settings → Pages → Deploy from a branch*, branche `main`, dossier `/ (root)`.
2. Ouvre l'adresse sur le téléphone, puis « Ajouter à l'écran d'accueil » (Safari) ou « Installer l'application » (Chrome).

L'appli fonctionne ensuite hors ligne. Après une modification des fichiers, change `CACHE` dans `sw.js`.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure de la page |
| `style.css` | Thème sombre et mise en page |
| `app.js` | Logique de l'appli (données, calculs, graphiques, chrono, sons) |
| `sw.js` | Service worker (cache hors ligne) |
| `manifest.webmanifest`, `icons/` | Installation en PWA |
| `confidentialite.html` | Politique de confidentialité (lien à donner dans la Play Console) |

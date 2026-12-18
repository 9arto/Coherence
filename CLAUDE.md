# Cohérence cardiaque

Appli web iPhone (installée sur l'écran d'accueil) pour des séances guidées de cohérence cardiaque, avec suivi.
Pour Jérémy, usage perso. Même famille visuelle que Kinetiks, Gamelle & Panier, En soi (dépôts `9arto/*`).
Règles générales : skill `appli-iphone` (sur le Mac, absent de ce PC) ; ici ce qui est propre à l'appli.

## Règles
- **Ne jamais perdre les données de séances** (clé `coherence_data`). Changer leur forme = `schema` + conversion sans perte dans `normalize()` + test.
- Copie datée dans `sauvegardes/` avant chaque modification (jamais publié).
- Chaque publication : augmenter `VERSION` dans `sw.js` **et** `App.VERSION` dans `js/app.js` ; nouveau fichier → liste `FILES` de `sw.js`.
- CSP stricte : pas de script/style dans le HTML, pas de `onclick`, pas de `style="…"` (boutons `data-act`).
- Publier seulement quand Jérémy le demande. Vérifications : `docs/VERIFS.md`.

## Index
- `index.html`, `css/`, `js/`, `icons/`, `sw.js`, `manifest.webmanifest` : l'appli, publiée telle quelle (racine du dépôt).
- `js/store.js` : données + calculs (testables seuls). `js/app.js` : écrans + séance. `js/sound.js` : sons. `js/update.js` : bandeau de mise à jour.
- `tests/base_test.js` : `node tests/base_test.js` (pas de Node sur le PC SNM : lancer sur le Mac).
- `docs/SUIVI.md` avancement · `docs/DECISIONS.md` décisions · `docs/QUESTIONS.md` à vérifier · `docs/VERIFS.md` contrôles avant publication.
- En ligne : https://9arto.github.io/coherence-cardiaque/ (dépôt `9arto/coherence-cardiaque`, branche `main`, racine).

# Vérifications avant publication

1. Données : une séance d'avant est toujours là après la mise à jour ; import = fusion sans perte.
2. `node tests/base_test.js` (sur le Mac) ; console du navigateur sans erreur (hors service worker dans le navigateur intégré).
3. Écrans Respirer / Séance / Fin / Suivi / Réglages en sombre et clair, à 390×844 et 375×667 : rien de coupé, rien ne dépasse.
4. Version augmentée (`sw.js` + `js/app.js`), nouveaux fichiers dans `FILES`.
5. Après envoi : https://9arto.github.io/coherence-cardiaque/sw.js montre la nouvelle version.
6. Points iPhone de `QUESTIONS.md` donnés à Jérémy.

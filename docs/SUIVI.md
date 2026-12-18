# Suivi

## 2026-12-18 — version 1.0.0
Fait :
- Refonte complète de la page unique d'origine (copie : `sauvegardes/index_ancienne-version_2026-12-18.html`).
- 3 onglets : Respirer (durée 3/5/10 min, rythme 5·5 / 4·6 / 4·4, son Cloche/Carillon/Bip/Muet), Suivi (aujourd'hui x/3, série, minutes sur 7 jours, ressenti, historique), Réglages (thème, rappels agenda, export/import, « À savoir »).
- Séance plein écran : décompte 3 s, bulle animée, anneau de progression, pause/reprise, arrêt, fenêtre de fin avec ressenti.
- Hors ligne (service worker), bandeau « Nouvelle version », icônes.

Testé sur PC (navigateur Chromium, 390×844 et 375×667, sombre et clair) : affichage, séance complète, pause, arrêt < 60 s non enregistré, enregistrement + ressenti, suivi, import sans doublon, fichier agenda, aucune erreur de console.
Non testé ici : service worker (bloqué par le navigateur intégré, comme pour En soi), son et Wake Lock sur iPhone, ouverture du .ics sur iPhone. Voir `QUESTIONS.md`.

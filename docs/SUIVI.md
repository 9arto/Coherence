# Suivi

## 2026-12-18 — version 1.1.1
- Dépôt renommé `9arto/Coherence`, liens mis à jour (agenda, README, CLAUDE.md). Nouvelle adresse vérifiée en ligne.

## 2026-12-18 — version 1.1.0 (publiée, vérifiée en ligne)
- Séance qui continue si on quitte l'appli (sons programmés d'avance). Interface refaite, plus épurée.
- Testé sur PC (390×844, 375×667, sombre et clair) : accueil, fenêtre de réglages, séance, pause/reprise (sons annulés puis reprogrammés), retour dans l'appli sans pause, fin + ressenti, Suivi, Réglages. Copie de la 1.0.0 : `sauvegardes/v1.0.0_2026-12-18/`.
- À vérifier sur iPhone : sons écran verrouillé (dépend d'iOS).

## 2026-12-18 — version 1.0.0
Fait :
- Refonte complète de la page unique d'origine (copie : `sauvegardes/index_ancienne-version_2026-12-18.html`).
- 3 onglets : Respirer (durée 3/5/10 min, rythme 5·5 / 4·6 / 4·4, son Cloche/Carillon/Bip/Muet), Suivi (aujourd'hui x/3, série, minutes sur 7 jours, ressenti, historique), Réglages (thème, rappels agenda, export/import, « À savoir »).
- Séance plein écran : décompte 3 s, bulle animée, anneau de progression, pause/reprise, arrêt, fenêtre de fin avec ressenti.
- Hors ligne (service worker), bandeau « Nouvelle version », icônes.

Testé sur PC (navigateur Chromium, 390×844 et 375×667, sombre et clair) : affichage, séance complète, pause, arrêt < 60 s non enregistré, enregistrement + ressenti, suivi, import sans doublon, fichier agenda, aucune erreur de console.
Publié le 18/12/2026 : dépôt public `9arto/coherence-cardiaque` (envoi par le site GitHub), Pages main/racine, vérifié en ligne (v1.0.0, icônes OK).
Non testé ici : service worker (bloqué par le navigateur intégré, comme pour En soi), son et Wake Lock sur iPhone, ouverture du .ics sur iPhone. Voir `QUESTIONS.md`.

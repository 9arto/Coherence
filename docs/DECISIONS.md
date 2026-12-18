# Décisions

- **2026-12-18 — Appli web installable (PWA), pas widget Claude.** Seule façon d'avoir l'animation fluide et les sons pendant la séance.
- **2026-12-18 — Style repris de Kinetiks / Gamelle / En soi** : fond sombre à halos, cartes en verre, boutons capsule, barre d'onglets flottante, thème Auto/Sombre/Clair, icônes Lucide, pas d'emoji. Couleur propre : ciel → violet (celle de la 1re version), pour la distinguer des 3 autres.
- **2026-12-18 — Publication depuis la racine du dépôt (Pages « branche main / racine »)**, sans GitHub Actions : pas de Git ni de Node sur le PC SNM, envoi par le site GitHub. Conséquence : pas de tests automatiques avant publication (à ajouter si le projet passe sur le Mac).
- **2026-12-18 — Rappels par fichier agenda (.ics), pas par notifications** : une appli installée depuis Safari ne peut pas programmer de notifications locales sans serveur.
- **2026-12-18 — Séance calée sur l'horloge** (plus de `setInterval` qui dérive) ; pause automatique si on quitte l'appli ; écran maintenu allumé (Wake Lock) ; son qui passe outre le mode silencieux (`audioSession = playback`).
- **2026-12-18 — Séance enregistrée seulement si ≥ 60 s ; « complète » si ≥ 90 % de la durée prévue.** Objectif affiché : 3 séances/jour (règle « 365 »), présentée comme repère, pas comme preuve.

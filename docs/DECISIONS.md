# Décisions

- **2026-12-18 — Appli web installable (PWA), pas widget Claude.** Seule façon d'avoir l'animation fluide et les sons pendant la séance.
- **2026-12-18 — Style repris de Kinetiks / Gamelle / En soi** : fond sombre à halos, cartes en verre, boutons capsule, barre d'onglets flottante, thème Auto/Sombre/Clair, icônes Lucide, pas d'emoji. Couleur propre : ciel → violet (celle de la 1re version), pour la distinguer des 3 autres.
- **2026-12-18 — Publication depuis la racine du dépôt (Pages « branche main / racine »)**, sans GitHub Actions : pas de Git ni de Node sur le PC SNM, envoi par le site GitHub. Conséquence : pas de tests automatiques avant publication (à ajouter si le projet passe sur le Mac).
- **2026-12-18 — Rappels par fichier agenda (.ics), pas par notifications** : une appli installée depuis Safari ne peut pas programmer de notifications locales sans serveur.
- **2026-12-18 — Séance calée sur l'horloge** (`Date.now`, plus de `setInterval` qui dérive) ; écran maintenu allumé (Wake Lock) ; son qui passe outre le mode silencieux (`audioSession = playback`).
- **2026-12-18 (v1.1.1) — Dépôt renommé `Coherence`** (adresse plus simple, majuscule comme Kinetiks et Gamelle) : https://9arto.github.io/Coherence/. L'ancienne adresse ne redirige pas : réinstaller l'icône. Données gardées (même site 9arto.github.io, même clé).
- **2026-12-18 (v1.1) — Pas de pause si on quitte l'appli** (demande de Jérémy) : la séance continue ; tous les sons sont programmés d'avance sur l'horloge audio pour continuer écran verrouillé si iOS le permet ; au retour, l'écran et les sons se recalent.
- **2026-12-18 (v1.1) — Design « premium épuré »** : accueil = salutation + grande bulle + 1 capsule de réglages (ouvre une fenêtre) + bouton blanc ; séance sans texte sur la bulle, boutons ronds ; Suivi en anneau + 3 chiffres ; Réglages en listes groupées façon iOS.
- **2026-12-18 — Séance enregistrée seulement si ≥ 60 s ; « complète » si ≥ 90 % de la durée prévue.** Objectif affiché : 3 séances/jour (règle « 365 »), présentée comme repère, pas comme preuve.

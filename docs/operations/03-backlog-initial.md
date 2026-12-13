# Backlog initial — critères de préparation

| ID | Priorité | Tâche | Dépendance | Critère de sortie |
|---|---|---|---|---|
| INIT-01 | P0 | Initialiser dépôt et CI | aucune | lint/typecheck/build automatisés |
| INIT-02 | P0 | Configurer Neon et Prisma | INIT-01 | connexion serveur et migration initiale |
| INIT-03 | P0 | Implémenter l'authentification (Clerk, ADR-009, remplace Auth.js) et admin provisioning | INIT-02 | CMS inaccessible sans session admin |
| INIT-04 | P0 | Créer tokens et shell UI public/CMS | INIT-01 | responsive et cohérence visuelle |
| PUB-01 | P0 | Construire Hero et accueil | INIT-04 | composition originale, sans portrait/photo fond |
| PUB-02 | P0 | Construire sections publiques | INIT-02, INIT-04 | données dynamiques et contenus publiés |
| PUB-03 | P0 | Détail projet et SEO | PUB-02 | URL stable, metadata et OG |
| PUB-04 | P0 | Formulaire contact | INIT-02 | validation, anti-spam, stockage message |
| CMS-01 | P0 | Dashboard CMS | INIT-03, INIT-04 | indicateurs calculés, pas de métriques fictives |
| CMS-02 | P0 | CRUD projets et médias | INIT-03, INIT-02, stockage décidé | draft/publication/prévisualisation |
| CMS-03 | P1 | CRUD compétences | INIT-03, INIT-02 | ordre et catégories |
| CMS-04 | P1 | CRUD expériences/formations | INIT-03, INIT-02 | dates et visibilité |
| CMS-05 | P1 | À propos et paramètres | INIT-03, INIT-02 | contenu public dynamique |
| CMS-06 | P0 | Messages | PUB-04 | lecture, statut, archivage, suppression |
| CMS-07 | P0 | CV | stockage décidé | remplacement et document courant |
| QA-01 | P0 | E2E sécurité et parcours critiques | PUB/CMS | tests passants |
| REL-01 | P0 | Déploiement et contenu validé | QA-01 | production vérifiée |

# Plan de livraison et dépendances

## Lot 0 — Cadrage
- Confirmer les contenus réels, les liens, les dates et les documents.
- Confirmer fournisseur média, email et domaine.
- Valider les tokens de design et le périmètre V1.
**Sortie :** décisions consignées et backlog priorisé.

## Lot 1 — Fondations
- Initialiser Next.js, TypeScript strict, lint, format, tests et CI.
- Configurer variables d'environnement et Prisma/Neon.
- Créer le schéma initial et migrations.
- Installer Clerk (ADR-009, remplace Auth.js) et protéger le CMS.
**Dépendances :** ADR stockage/email peut rester en attente si aucun upload/email n'est encore implémenté.

## Lot 2 — Direction artistique et système UI
- Définir tokens, typographies, grille, responsive et primitives UI.
- Concevoir Hero original, navigation et footer.
- Définir composants de contenu et cartes de projets.
- Concevoir shell CMS, formulaires, tableaux et feedback.
**Sortie :** composants de base validés sur les pages principales.

## Lot 3 — Site public
- Accueil et sections éditoriales.
- Listing et détail projet.
- Expériences, formation, compétences, à propos.
- Contact et téléchargement CV.
- SEO, sitemap et responsive.

## Lot 4 — CMS
- Authentification et dashboard.
- CRUD projets, catégories, technologies.
- CRUD compétences, expériences, formations.
- À propos et paramètres.
- Messages et documents.
- Prévisualisation et publication.

## Lot 5 — Qualité et sécurité
- Tests unitaires des règles métier.
- Tests intégration DB et mutations.
- Tests E2E des parcours critiques.
- Contrôles accessibilité, performance, SEO et sécurité.
- Test restauration/backup et vérification migrations.

## Lot 6 — Mise en production
- Configurer Neon production, Vercel, domaine et secrets.
- Exécuter migrations de production de manière contrôlée.
- Provisionner le compte admin.
- Ajouter les contenus réels validés.
- Vérifier formulaires, CV, liens, métadonnées et monitoring.

## Priorités V1
P0 : authentification admin, publication sécurisée, CRUD projets, contenus publics, contact, responsive, CV.
P1 : gestion complète des compétences/expériences/formations, SEO, prévisualisation.
P2 : analytics externe, historique d'activité plus complet, améliorations éditoriales.

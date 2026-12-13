# AMINATA DIANE — Portfolio & CMS

Dossier de référence produit, technique, design et orchestration d'agents IA.

> **Statut : cadrage V1 — non implémenté.** Les visuels de `reference-images/` sont des références d'ambiance et de direction, pas des maquettes définitives, ni des spécifications pixel-perfect. L'équipe de conception doit produire une interface originale et cohérente à partir des principes documentés.

## Objectif
Construire un portfolio professionnel éditorial, sobre et créatif pour Aminata DIANE, accompagné d'un CMS privé permettant de gérer les contenus sans modifier le code.

## Démarrage recommandé
1. Lire `AGENTS.md` avant toute intervention.
2. Lire `docs/product/01-vision-et-perimetre.md` et `docs/design/01-direction-artistique.md`.
3. Lire `docs/architecture/01-architecture-cible.md` et `docs/architecture/02-modele-de-donnees.md`.
4. Exécuter les lots dans `docs/operations/01-plan-de-livraison.md`.
5. Consigner toute décision structurante dans `docs/architecture/03-decisions-architecturales.md`.

## Stack de référence
- Next.js App Router + TypeScript
- PostgreSQL managé sur Neon
- Prisma ORM
- Clerk (`@clerk/nextjs`) pour l’authentification de l’administrateur, sans inscription publique (ADR-009)
- Server Components par défaut, Server Actions pour les mutations internes, Route Handlers pour les interfaces HTTP publiques
- Déploiement Vercel, dépôt GitHub
- Tailwind CSS pour les fondations de style ; composants UI construits selon le besoin réel

Les versions exactes et la compatibilité des packages doivent être vérifiées au démarrage du dépôt. Ne pas inventer de versions ni mettre à jour les dépendances sans vérifier les notes de compatibilité.

## Arborescence du dossier
- `AGENTS.md` : règles communes à tous les agents.
- `agents/` : missions, limites et critères d'acceptation par spécialité.
- `docs/product/` : vision, spécifications et parcours.
- `docs/architecture/` : architecture, données, API, décisions.
- `docs/design/` : direction artistique et règles de motion.
- `docs/operations/` : plan, qualité, sécurité et déploiement.
- `reference-images/` : visuels de référence, à interpréter et non à recopier.

## Hypothèses à valider
Le document est suffisamment détaillé pour lancer la conception et le squelette technique, mais les informations biographiques, les expériences, les diplômes, les liens sociaux, les textes définitifs, les captures réelles des projets et le CV doivent être fournis/vérifiés par la propriétaire avant publication.

## Démarrage local (Lot 1 — Fondations)
Prérequis : Node.js ≥ 22, pnpm 11, Docker.

```bash
pnpm install              # installe et génère le client Prisma
cp .env.example .env      # variables locales (jamais commitées)
pnpm db:up                # PostgreSQL local (Docker, port 5433)
pnpm db:migrate           # applique les migrations
pnpm db:seed              # données de démonstration « [DÉMO] » (refusé en production)
pnpm db:import-cv         # données du CV (prisma/data/cv.ts) : ajoute ce qui manque, non publié, sans écraser le CMS
pnpm dev                  # http://localhost:3000
```

Authentification (Clerk, ADR-009) :
1. Renseigner `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` et `CLERK_SECRET_KEY` dans `.env` (`pnpm dlx clerk@latest env pull` ou Dashboard Clerk). Ne jamais les commiter.
2. L’inscription publique est désactivée (mode « restricted ») : créer le compte administrateur depuis le Dashboard Clerk (Users → Create user) ou par invitation.
3. Attribuer le rôle : `pnpm admin:provision <email>` (retrait : `pnpm admin:provision <email> --revoke`).
4. Se connecter sur `/admin/login`.

Contrôles (identiques à la CI) : `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm build`.

Tests de bout en bout (navigateur, base locale) : `pnpm test:e2e`. Voir [tests/e2e/README.md](tests/e2e/README.md).

Versions installées le 2026-12-13 : Next.js 16.5.1, React 19.3.1, TypeScript 5.9, Tailwind CSS 4.3, Prisma 7.10.1 (+ `@prisma/adapter-pg`), Zod 4.6, Vitest 5.1.

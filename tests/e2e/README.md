# Tests de bout en bout (QA-01)

Parcours critiques testés dans un vrai navigateur (Playwright, Chromium) contre le serveur de dev et la base **locale** :

- visiteur : accueil, refus d'accès anonyme au CMS, formulaire de contact (accents), écran de connexion limité à Google ;
- admin : tableau de bord, projet (brouillon → publication → visible → suppression), message (lecture, suppression), remplacement du CV (et refus d'un faux PDF).

## Lancer

```bash
pnpm db:up          # base locale (port 5433)
pnpm test:e2e       # démarre le serveur de dev s'il ne tourne pas déjà
```

Première installation du navigateur : `pnpm exec playwright install chromium`.

## Compte admin de test

- Instance Clerk de **développement** uniquement (le setup refuse une clé autre que `sk_test_`).
- Utilisateur dédié : `externalId` `e2e-admin`, email `e2e-admin+clerk_test@example.com` (adresse de test Clerk, aucun email envoyé), `publicMetadata.role = "ADMIN"`.
- Connexion par ticket (jeton de connexion créé avec `CLERK_SECRET_KEY`), sans mot de passe.
- Prérequis Clerk (instance de dev) : « Sign-up with email » activé pour que le compte ait un email ; « Sign-in with email » désactivé (l'écran de connexion reste Google seul, vérifié par un test).
- Le compte n'existe pas dans l'instance de production.

## Données

- `global.setup.ts` sauvegarde le CV courant (`tests/e2e/.state/`, ignoré par Git).
- `global.teardown.ts` s'exécute même en cas d'échec : supprime les projets `e2e-*` et les messages `@e2e.invalid`, restaure le CV, puis retire/republie le CV dans le CMS pour vider le cache du site public.
- `db-tasks.ts` refuse toute base qui n'est pas sur `localhost`.

## Limites connues

- Une page introuvable dynamique répond 200 avec `noindex` (streaming avec Cache Components, ADR-011) : les tests vérifient le contenu, pas le code HTTP.
- Premier passage lent : le serveur de dev compile chaque page à sa première visite.

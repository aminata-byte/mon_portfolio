# Registre des décisions architecturales (ADR)

Chaque décision est datée et reçoit un statut : proposée, acceptée, remplacée.

## ADR-001 — Monolithe modulaire Next.js
- Statut : proposé pour V1.
- Décision : site public et CMS dans le même projet Next.js.
- Motif : périmètre modéré, un seul administrateur, déploiement simplifié.
- Conséquence : frontières de modules strictes, pas de microservices.

## ADR-002 — PostgreSQL managé Neon + Prisma
- Statut : proposé pour V1.
- Décision : PostgreSQL managé, Prisma pour schéma et accès aux données.
- Conséquence : migrations versionnées et accès DB serveur uniquement.

## ADR-003 — Auth.js pour le CMS
- Statut : remplacé par ADR-009 (2026-12-13).
- Décision : authentification administrateur sans inscription publique.
- Conséquence : provisioning du premier administrateur via script sécurisé.

## ADR-004 — Références visuelles non contractuelles
- Statut : accepté.
- Décision : les images jointes sont des inspirations, non des maquettes définitives.
- Conséquence : le design frontend doit concevoir une expérience originale conforme aux principes documentés.

## ADR-005 — Stockage média externe
- Statut : accepté (2026-12-13, choix d'Aminata).
- Options comparées : Vercel Blob, stockage S3 compatible (Cloudflare R2), Cloudinary.
- Critères : simplicité Vercel, coûts, URLs publiques, suppression, sécurité upload, possibilité de migration.
- Décision : Vercel Blob en production (`@vercel/blob`, jeton `BLOB_READ_WRITE_TOKEN`), dossier `public/uploads/` (ignoré par Git) en développement et en test. Une seule interface (`src/lib/storage/index.ts`) : changer de fournisseur ne touche que ce fichier.
- Sécurité upload : format réel vérifié par les octets (JPEG, PNG, WebP), taille ≤ 4 Mo (limite Vercel 4,5 Mo par requête, `serverActions.bodySizeLimit`), dimensions lues dans l'en-tête, clé générée par le serveur (UUID), nom de fichier client jamais réutilisé. Un média est supprimé (base + fichier) quand plus aucun projet ni CV ne l'utilise ; les fichiers versionnés (`storageKey` en `static/`) ne sont jamais supprimés.
- CV (CMS-07) : PDF reconnu par sa signature `%PDF-` et l'extension `.pdf`, ≤ 4 Mo, clé `cv/<uuid>.pdf`. Un seul CV conservé : le remplacement active le nouveau en transaction puis supprime l'ancien fichier. « Retirer du site » masque le lien sans supprimer le fichier. Le nom d'origine n'est affiché que dans le CMS ; le visiteur télécharge `Aminata_DIANE_CV.pdf` (`?download=1` sur Vercel Blob, autre domaine). Lecture publique en cache, tag `resume`. Le CV du dépôt (`public/cv/`) devient le CV courant à l'import s'il n'en existe aucun.

## ADR-006 — Prisma 7 stable avec adaptateur `pg`
- Statut : proposé (2026-12-13).
- Décision : Prisma 7.10.1 (CLI et client), générateur `prisma-client` vers `src/generated/prisma`, adaptateur `@prisma/adapter-pg`. Prisma 8 n'est disponible qu'en RC et n'est pas retenu.
- Motif : version stable ; l'adaptateur `pg` fonctionne avec Neon et avec un PostgreSQL local.
- Conséquence : `.env` est chargé nativement (`process.loadEnvFile`) dans `prisma.config.ts`, sans dépendance `dotenv`.

## ADR-007 — `User.role` nullable, sans valeur par défaut
- Statut : remplacé par ADR-009 (2026-12-13).
- Décision : un compte créé par l'adaptateur Auth.js n'a aucun rôle. Seul le script de provisioning attribue `ADMIN`.
- Motif : empêcher qu'une connexion non prévue crée un administrateur.
- Conséquence : chaque contrôle d'accès vérifie `role === "ADMIN"`.

## ADR-008 — Base locale Docker
- Statut : proposé (2026-12-13).
- Décision : `docker-compose.yml` fournit un PostgreSQL 17 isolé (port 5433) pour le développement. Neon reste la cible preview et production.

## ADR-009 — Clerk pour l’authentification du CMS
- Statut : accepté (2026-12-13, décision de la propriétaire). Remplace ADR-003 et ADR-007.
- Décision : l’authentification de l’administrateur est confiée à Clerk (`@clerk/nextjs`, application `app_3NOhMcBTt8Ynqy8w2Vw7ySxqCy2`). Connexion sur `/admin/login`, aucune page d’inscription.
- Motif : service géré (sessions, MFA, protection contre les attaques, récupération de compte) sans tables ni adaptateur à maintenir pour un unique administrateur.
- Dépendance : `@clerk/nextjs` fournit le proxy (`clerkMiddleware`), les helpers serveur (`auth`, `currentUser`) et le Backend SDK (`createClerkClient`, utilisé par le script de provisioning, sans dépendance supplémentaire). Alternative native : implémenter sessions, hachage et récupération de mot de passe soi-même, plus risqué. Coût de maintenance : suivi des versions majeures Clerk, dépendance à un fournisseur externe et à ses clés.
- Rôle : `publicMetadata.role === "ADMIN"` (modifiable uniquement côté serveur via le Backend SDK). Vérifié côté serveur par `requireAdmin()` / `getAdminStatus()` (`src/lib/auth/admin.ts`) dans chaque page et Server Action du CMS. Le proxy (`src/proxy.ts`) n’exige qu’une session sur `/admin` (hors `/admin/login`) : c’est une première barrière, pas la seule.
- Inscription : mode « restricted » sur l’instance Clerk (seuls les comptes créés depuis le Dashboard ou invités peuvent exister). Les URLs sign-up sont retirées de la configuration.
- Provisioning : `pnpm admin:provision <email>` (`scripts/provision-admin.ts`) attribue le rôle à un utilisateur Clerk existant ; `--revoke` le retire. Aucun endpoint public ne peut attribuer ce rôle.
- Conséquences : suppression des modèles `User`, `Account`, `Session`, `VerificationToken` et de l’enum `Role` (migration `remove_authjs_models`, tables vides jamais utilisées). Les clés `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` et `CLERK_SECRET_KEY` sont requises à l’exécution. Elles sont vérifiées par le SDK Clerk, pas par `getServerEnv()` : l’accès à la base ne dépend pas de l’authentification. Interface Clerk en français via `@clerk/localizations` (`frFR`). L’instance de production Clerk reste à créer et à configurer (inscription restreinte) avant le déploiement.

## ADR-010 — Lectures publiques en cache, invalidées par tag
- Statut : proposé (2026-12-13).
- Décision : les requêtes publiques (`src/features/*/queries.ts`) utilisent `"use cache"`, `cacheLife("hours")` et un tag par module (`src/lib/cache/tags.ts`). Elles ne lisent que les contenus publiés ou visibles et renvoient des objets explicites, jamais les types Prisma.
- Conséquences : la page d'accueil est pré-rendue au build, ce qui demande une base accessible au build (service PostgreSQL ajouté à la CI). Chaque mutation du CMS devra invalider le tag concerné (`updateTag` / `revalidateTag`), sinon le site public garde l'ancienne version jusqu'à une heure. En développement, un rechargement forcé ignore le cache.

## ADR-011 — SEO : URL du site, indexation et pages projet
- Statut : proposé (2026-12-13).
- Décision : `SITE_URL` (défaut `http://localhost:3000`) sert de `metadataBase`, de base du sitemap et du robots. `SITE_INDEXABLE` vaut `false` par défaut : `robots.txt` interdit tout et les pages portent `noindex` tant que la production n'est pas validée. L'URL canonique et `og:url` sont déclarées par chaque page, jamais dans le layout racine (une valeur héritée serait fausse et casse le pré-rendu de la route de connexion). L'image Open Graph est une route fixe `/og-image`, partagée par toutes les pages. `/projets/[slug]` ne sert que les projets publiés ; un brouillon ou un slug inconnu affiche la page introuvable avec `noindex`.
- Conséquences : passer `SITE_INDEXABLE=true` et `SITE_URL` au domaine réel au moment de la mise en ligne. Le 404 d'un slug inconnu ou d'un brouillon est rendu en streaming : le contenu et la balise `noindex` sont corrects, mais le code HTTP reste 200, en développement comme en production (comportement documenté de Cache Components, vérifié par les tests E2E). Un vrai 404 imposerait une lecture en base dans le proxy à chaque requête : non retenu. Le CMS devra invalider `project:<slug>` en plus du tag `projects`.

## ADR-012 — Formulaire de contact : anti-spam et limitation de débit
- Statut : proposé (2026-12-13).
- Décision : `POST /api/contact` n'accepte que du JSON de 16 Kio maximum, validé par un schéma zod strict (`src/features/messages/schemas.ts`). Champ piège `website` : s'il est rempli, la réponse est un succès identique et rien n'est enregistré. La limitation de débit compte en base les messages reçus sur une heure par empreinte d'IP (5 au maximum). L'empreinte est un HMAC-SHA256 avec la clé `CONTACT_IP_SECRET` : l'IP brute n'est jamais stockée ni journalisée. Aucun email envoyé en V1.
- Motif : pas de dépendance ni de service supplémentaire (Redis, fournisseur anti-bot) ; la base partagée rend la limite valable quelle que soit le nombre d'instances. Un simple hachage d'IPv4 sans clé serait réversible.
- Conséquences : `CONTACT_IP_SECRET` (32 caractères minimum) est obligatoire en production. Les messages rejetés par le piège ou la validation ne sont pas comptés. Codes de réponse : 200, 400, 413, 415, 422, 429, 500 (contrat `ContactResponse` dans `src/features/messages/limits.ts`). À prévoir dans CMS-06 : purge ou effacement de `ipHash` après un délai défini.

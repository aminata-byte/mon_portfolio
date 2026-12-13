# Architecture cible

## 1. Décision de haut niveau
Adopter un **monolithe modulaire Next.js**. Le site public, le CMS et les règles métier sont dans un même dépôt et un même déploiement. Cette approche réduit l'exploitation et le coût de coordination pour un portfolio avec un seul administrateur.

## 2. Stack
| Couche | Choix | Règle |
|---|---|---|
| Framework | Next.js App Router | Rendu serveur par défaut |
| Langage | TypeScript strict | Contrats typés et validation runtime |
| UI | React + Tailwind CSS | Design tokens centralisés |
| Motion | CSS/WAAPI ou Motion si justifié | Respect de `prefers-reduced-motion` |
| Base | Neon PostgreSQL | Connexion serveur uniquement |
| ORM | Prisma | Migrations versionnées |
| Auth | Clerk (ADR-009) | Pas d'inscription publique ; rôle ADMIN dans les publicMetadata, vérifié côté serveur |
| Hébergement | Vercel | Preview par PR, production contrôlée |
| Versionnement | GitHub | PR, checks CI et protection de branche |

## 3. Vue logique

```mermaid
flowchart TB
  V[Visiteur] --> PUB[Site public Next.js]
  A[Administrateur] --> CMS[CMS privé Next.js]
  PUB --> APP[Modules applicatifs]
  CMS --> APP
  APP --> AUTH[Clerk / contrôle d'accès]
  APP --> SVC[Services métier]
  SVC --> PRISMA[Prisma]
  PRISMA --> DB[(Neon PostgreSQL)]
  PUB --> CONTACT[Route Handler contact]
  CONTACT --> SVC
  APP --> STORAGE[Stockage fichiers externe - à choisir]
  APP --> EMAIL[Email transactionnel - option à décider]
```

## 4. Principes Next.js
- `app/(public)/` pour les pages publiques ; `app/admin/` pour le CMS ; `app/api/` pour les Route Handlers.
- Server Components par défaut ; composants client limités aux formulaires interactifs, filtres, menus et animations nécessitant un état client.
- Accès Prisma uniquement côté serveur.
- Les Server Actions sont des points d'entrée serveur : authentification, autorisation, validation et gestion d'erreur sont obligatoires dans chaque mutation.
- Ne pas considérer le middleware comme unique frontière de sécurité.
- Cache/revalidation explicites après mutation. Les contenus publiés peuvent être revalidés par tag ou chemin ; le CMS doit afficher la donnée fraîche.

## 5. Modules métier
`projects`, `skills`, `experiences`, `education`, `about`, `messages`, `media`, `settings`, `auth`.
Chaque module regroupe schéma/validation, opérations serveur, composants UI et tests selon la structure retenue. Ne pas créer un système de plugin ou un framework de modules dynamique.

## 6. Frontières de responsabilité
- UI : présentation, interactions et feedback ; aucune règle d'autorisation métier.
- Application : cas d'usage, orchestration, validation, autorisation et revalidation.
- Data : Prisma et requêtes ciblées.
- Domain : types, règles et statuts indépendants de React lorsque cela apporte une vraie valeur.

## 7. Erreurs
Utiliser des erreurs applicatives contrôlées pour distinguer validation, non-authentifié, interdit, introuvable et erreur interne. Les logs serveur peuvent contenir un identifiant de corrélation et le contexte technique minimal, jamais les secrets ou le corps complet d'un message privé par défaut.

## 8. Choix restant à confirmer avant implémentation
- Fournisseur de stockage des images et du CV (Vercel Blob, S3 compatible ou autre).
- Fournisseur email/notification pour recevoir les messages (ou consultation exclusive du CMS en V1).
- Analytics : aucun outil n'est imposé ; ne pas simuler les données.
- Domaine final et adresse email publique.

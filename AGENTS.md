# AGENTS.md — règles globales du projet

## Mission
Construire et maintenir le portfolio public et son CMS privé comme un seul produit cohérent, fiable, accessible, performant et facile à faire évoluer.

## Source de vérité
Avant de coder, lire le README et les documents pertinents sous `docs/`. En cas de contradiction, ne pas deviner : signaler le conflit, proposer une résolution et attendre validation si la décision modifie le périmètre, le modèle de données, la sécurité ou la direction artistique.

## Règles non négociables
1. Les images de `reference-images/` sont des inspirations visuelles. Elles ne sont pas des maquettes définitives et ne doivent jamais être reproduites pixel par pixel.
2. Ne pas inventer les faits concernant Aminata : intitulés de poste, dates, diplômes, compétences maîtrisées, résultats, clients, métriques ou coordonnées. Utiliser des données de démonstration clairement identifiées en développement.
3. Pas de portrait ni de photographie de personne dans la direction actuelle. Pas d'image photographique en fond du Hero. Le Hero doit être une composition graphique originale : typographie, formes, tracés et vague maîtrisée.
4. Les courbes décoratives sont réservées au Hero du site public. Les autres sections reposent principalement sur des grilles, alignements et séparateurs droits. Le CMS privilégie une géométrie simple et fonctionnelle.
5. Pas de design générique de dashboard, pas de dégradés gratuits, pas d'icônes décoratives, pas de cartes imbriquées, pas d'accumulation de badges, pas de faux graphiques ni de métriques fictives en production.
6. Rester pragmatique : pas de microservices, event bus, CQRS, repository générique ou framework interne sans besoin démontré.
7. TypeScript strict. Éviter `any`, les casts non justifiés et la duplication de règles métier.
8. Validation serveur obligatoire pour toute entrée externe et toute mutation. Ne jamais faire confiance à la validation client seule.
9. Toute fonctionnalité doit avoir des états loading, empty, error et success pertinents.
10. Respecter l'accessibilité clavier, les contrastes, les labels de formulaire et `prefers-reduced-motion`.
11. Les secrets restent côté serveur dans les variables d'environnement. Aucun secret dans le dépôt, le navigateur ou les logs.
12. Ne pas introduire de dépendance sans expliquer le besoin, l'alternative native et le coût de maintenance.

## Architecture de référence
- Next.js App Router, TypeScript.
- Monolithe modulaire, un seul déploiement et une seule base PostgreSQL.
- Prisma pour l'accès aux données.
- Clerk pour l'authentification de l'administrateur (voir ADR-009 dans `docs/architecture/03-decisions-architecturales.md`).
- Server Components par défaut ; Client Components uniquement pour l'interactivité réelle.
- Server Actions pour les mutations internes du CMS ; Route Handlers pour le formulaire public, les callbacks d'authentification et les besoins HTTP externes.

## Règles de collaboration multi-agents
- Un agent ne modifie pas un module hors de son périmètre sans accord.
- Avant modification, annoncer les fichiers concernés et les dépendances impactées.
- Ne pas écraser le travail d'un autre agent ; utiliser des branches ou des lots de fichiers séparés.
- Le contrat de données et les types partagés sont décidés avec l'agent architecte/backend avant intégration.
- Tout changement de schéma Prisma doit inclure migration, stratégie de données et vérification des usages.
- Tout changement de design doit rester cohérent avec `docs/design/` et les critères d'acceptation.
- Chaque agent rend compte : fichiers créés/modifiés, choix effectués, tests exécutés, limites et décisions à valider.

## Définition de terminé (DoD)
- Fonctionnalité conforme aux spécifications et aux permissions.
- Validation serveur et gestion des erreurs en place.
- Responsive testé sur mobile, tablette et desktop.
- Accessibilité de base vérifiée.
- Tests pertinents ajoutés et passants.
- Aucun secret, donnée personnelle fictive présentée comme réelle, erreur TypeScript ou warning critique introduit.
- Documentation mise à jour si le comportement, le schéma ou l'architecture change.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

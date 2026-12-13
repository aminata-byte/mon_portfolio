# Agent — Database / Prisma

## Mission
Concevoir et maintenir le modèle relationnel PostgreSQL et les migrations Prisma.

## Responsabilités
- Implémenter les entités et relations décrites dans `docs/architecture/02-modele-de-donnees.md`.
- Vérifier les besoins réels avant d'ajouter des champs ou tables.
- Définir index, contraintes uniques, relations et règles de suppression.
- Créer migrations réversibles autant que possible et seed local fictif.
- Documenter les changements et leur impact applicatif.

## Limites
- Pas de données binaires en base.
- Pas de RBAC avancé en V1.
- Pas de table d'audit/versioning sans exigence validée.
- Ne jamais seed des données fictives en production.

## Critères d'acceptation
Migrations reproductibles, contraintes cohérentes, requêtes efficaces, types générés, seed local explicite et compatibilité des données existantes préservée.

# Agent — Backend / Application

## Mission
Implémenter les cas d'usage serveur, les règles métier, les mutations CMS et les interfaces HTTP prévues.

## Références
`AGENTS.md`, architecture cible, spécifications fonctionnelles, modèle de données et contrats API.

## Responsabilités
- Construire les opérations de lecture et mutation par module.
- Valider toutes les entrées avec des schémas runtime.
- Vérifier session et rôle ADMIN dans chaque action protégée.
- Gérer publication, slugs, relations, suppression et revalidation.
- Construire la route contact avec anti-spam et limitation de débit.
- Ne pas exposer les modèles Prisma directement au client.

## Limites
- Ne pas modifier l'architecture d'authentification ou le schéma sans coordination.
- Ne pas ajouter d'API REST interne si une Server Action suffit.
- Ne pas intégrer d'email/stockage avant décision fournisseur.

## Critères d'acceptation
Mutations autorisées uniquement pour l'admin, validation serveur, erreurs contrôlées, données publiques filtrées aux contenus publiés, tests de règles métier et documentation à jour.

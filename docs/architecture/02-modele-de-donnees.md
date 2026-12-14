# Modèle de données V1

## 1. Principes
PostgreSQL via Neon, Prisma comme ORM. Les contenus publics disposent d'un statut de publication. Les dates techniques sont stockées en UTC. Les slugs sont uniques. Les relations de technologies et catégories sont normalisées. Ne pas stocker de fichiers binaires en base.

## 2. Entités
> **Note (2026-12-13, ADR-009)** : les entités Auth.js `User`, `Account`, `Session`, `VerificationToken` et l’enum `Role` sont remplacées par Clerk. Aucune table utilisateur en base ; le rôle ADMIN est porté par les `publicMetadata` Clerk. Tables supprimées par la migration `remove_authjs_models`.

| Entité | Rôle | Champs principaux (indicatifs) |
|---|---|---|
| Project | Réalisation | id, title, slug unique, excerpt, description, role, context, coverImageId, demoUrl, repositoryUrl, status, featured, sortOrder, publishedAt, createdAt, updatedAt |
| Category | Catégorie projet | id, name, slug unique, sortOrder |
| Technology | Technologie | id, name unique, slug unique, category/label optionnel, sortOrder |
| ProjectTechnology | Jointure | projectId, technologyId, clé composite unique |
| ProjectCategory | Jointure si multi-catégories retenu | projectId, categoryId |
| SkillGroup | Groupe de compétences | id, name, description optionnelle, sortOrder, isVisible |
| Skill | Compétence affichée | id, name, groupId, technologyId optionnel, sortOrder, isVisible |
| Experience | Expérience | id, organization, role, location optionnelle, description, startDate, endDate nullable, isCurrent, sortOrder, isPublished |
| Education | Formation ou certification | id, kind (DEGREE, CERTIFICATION), institution, degree, field, description, startDate nullable, endDate nullable, isCurrent, sortOrder, isPublished |
| Message | Contact entrant | id, name, email, subject nullable, body, status, receivedAt, readAt nullable, archivedAt nullable, antiSpam metadata minimale |
| SiteSettings | Paramètres globaux | id singleton, displayName, tagline (accroche du Hero), availability nullable (disponibilité du Hero, vide = masquée), shortBio, publicEmail, publicPhone nullable, location nullable, socialLinks JSON validé, seoTitle, seoDescription, updatedAt |
| Media | Métadonnées fichier | id, storageKey, url, mimeType, sizeBytes, width/height nullable, altText, createdAt |
| Resume | Document CV courant | id, mediaId, originalFilename, isActive, updatedAt |

## 3. Relations principales
```mermaid
erDiagram
  User ||--o{ Account : has
  User ||--o{ Session : has
  Project ||--o{ ProjectTechnology : uses
  Technology ||--o{ ProjectTechnology : referenced_by
  Project ||--o{ ProjectCategory : classified_as
  Category ||--o{ ProjectCategory : contains
  SkillGroup ||--o{ Skill : groups
  Technology ||--o{ Skill : maps_to
  Media ||--o{ Project : cover_for
  Media ||--o{ Resume : document
```

## 4. Statuts et contraintes
- `Project.status`: `DRAFT`, `PUBLISHED`, `ARCHIVED`.
- `Message.status`: `UNREAD`, `READ`, `ARCHIVED`.
- `User.role`: `ADMIN` en V1.
- `Project.publishedAt` requis quand le statut est `PUBLISHED`.
- `Experience.endDate` et `Education.endDate` nullables pour les éléments en cours ; cohérence entre `isCurrent` et `endDate` contrôlée par service.
- `Education.kind` (migration `education_certification`, 2026-12-14) : un diplôme exige un début (validation du CMS) ; une certification n'a qu'une date d'obtention facultative, stockée dans `startDate`. Le site affiche les diplômes puis les certifications.
- Slugs normalisés et uniques.
- Suppression d'une technologie liée : empêcher ou retirer proprement les relations, sans supprimer silencieusement les projets.
- `SiteSettings` : singleton applicatif, avec contrainte ou stratégie garantissant un seul enregistrement.

## 5. À ne pas surmodéliser
Pas d'entité Admin ni User en base : l'administrateur est un utilisateur Clerk (ADR-009). Pas de table ActivityLog complète en V1 sans besoin d'audit défini. Pas de système de versioning éditorial ; les sauvegardes DB et l'historique Git couvrent les besoins initiaux.

## 6. Migration
L'agent database doit produire le schéma Prisma, les migrations et un seed local contenant uniquement des données fictives explicitement identifiées. Les données réelles d'Aminata ne doivent être intégrées qu'après validation.

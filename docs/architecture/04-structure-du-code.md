# Structure cible du dépôt applicatif

```text
aminata-diane-portfolio/
├── AGENTS.md
├── README.md
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── brand/
│   └── fonts/                 # seulement si licences et fichiers fournis
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── projets/[slug]/page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── sitemap.ts
│   │   │   └── robots.ts
│   │   ├── admin/
│   │   │   ├── login/page.tsx
│   │   │   ├── (protected)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── projets/
│   │   │   │   ├── competences/
│   │   │   │   ├── experiences/
│   │   │   │   ├── formations/
│   │   │   │   ├── a-propos/
│   │   │   │   ├── messages/
│   │   │   │   ├── documents/
│   │   │   │   └── parametres/
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       └── contact/route.ts
│   ├── components/
│   │   ├── ui/                 # primitives réutilisables, sans logique métier
│   │   ├── public/
│   │   └── admin/
│   ├── features/
│   │   ├── projects/
│   │   │   ├── components/
│   │   │   ├── schemas.ts
│   │   │   ├── actions.ts
│   │   │   ├── queries.ts
│   │   │   └── types.ts
│   │   ├── skills/
│   │   ├── experiences/
│   │   ├── education/
│   │   ├── about/
│   │   ├── messages/
│   │   ├── media/
│   │   ├── settings/
│   │   └── auth/
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── env/
│   │   ├── security/
│   │   ├── storage/
│   │   └── utils/
│   ├── styles/
│   │   └── globals.css
│   └── types/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── .github/workflows/ci.yml
```

## Règles d'organisation
- Les composants métier restent dans `features/<module>/components` ; `components/ui` contient seulement les primitives réellement partagées.
- `queries.ts` contient les lectures serveur ; `actions.ts` les mutations et cas d'usage ; `schemas.ts` la validation runtime.
- Ne pas exposer Prisma types directement à l'interface publique : sélectionner des DTO explicites.
- Ne pas créer un `services/` générique fourre-tout. Ajouter une couche seulement si elle porte une règle métier réutilisée.
- Les fichiers de route orchestrent et composent ; ils ne doivent pas contenir les requêtes SQL/Prisma complexes.

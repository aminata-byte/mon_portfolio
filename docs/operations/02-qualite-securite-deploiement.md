# Qualité, sécurité et exploitation

## 1. Tests
- Unitaires : validations, règles de publication, slugs, transitions de statuts.
- Intégration : requêtes Prisma, contraintes uniques, mutations protégées.
- E2E : login admin, refus d'accès anonyme, création/publication projet, visibilité publique, message contact, remplacement CV.
- Visuels : snapshots ciblés si stables ; revue manuelle obligatoire pour le rendu éditorial.

## 2. Sécurité
- Authentification et contrôle de rôle côté serveur sur chaque action CMS.
- Pas d'inscription ouverte.
- Validation runtime de toutes les entrées.
- Protection anti-spam et rate limiting sur le formulaire contact.
- Upload sécurisé : MIME vérifié, taille limitée, noms non exécutables, stockage hors base, accès public seulement aux médias publiés.
- Protection contre XSS : échappement par défaut ; si contenu riche, assainissement serveur avec bibliothèque maintenue.
- Secrets dans Vercel Environment Variables / gestionnaire de secrets.
- Headers de sécurité et CSP à définir/tester selon les ressources nécessaires.
- Logs sans mots de passe, tokens, secrets ni contenu sensible des messages.
- Dépendances auditées et mises à jour contrôlées.

## 3. Performance
- Server Components par défaut.
- Images optimisées et dimensions explicites.
- Charger les animations et composants clients uniquement quand nécessaires.
- Éviter les bundles d'icônes complets et les bibliothèques lourdes sans besoin.
- Limiter les requêtes N+1 ; sélectionner seulement les champs nécessaires.
- Cibles à suivre : Core Web Vitals, poids initial, temps de réponse des pages et formulaires.

## 4. Accessibilité
Viser WCAG 2.2 AA : navigation clavier, focus, contrastes, sémantique, labels, messages d'erreur et mouvement réduit.

## 5. CI/CD
À chaque PR : install reproductible, lint, typecheck, tests unitaires, build. Tests d'intégration avec DB de test si configurée. Déploiement preview pour revue. Production uniquement depuis branche protégée après validation.

## 6. Environnements
- Local : base Neon de développement ou PostgreSQL local isolé.
- Preview : base dédiée/isolée, jamais la base de production.
- Production : base Neon séparée et secrets distincts.
- Ne jamais lancer un seed de démonstration sur production.

## 7. Sauvegarde et incidents
Définir la politique de sauvegarde et de restauration Neon avant lancement. Documenter comment revenir à une version précédente, comment corriger une migration et comment révoquer une session administrateur.

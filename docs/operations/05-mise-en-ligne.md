# Mise en ligne (REL-01) — liste de contrôle

Document de travail pour la mise en production du portfolio et du CMS. Les cases se cochent au fur et à mesure.
Légende : **[A]** action d'Aminata (comptes, paiements, réglages de services) ; **[C]** action dans le code ou le terminal, faite avec l'agent.

## 0. État réel au 2026-12-14 — formule gratuite

La mise en ligne a été faite **sans domaine payant**. Les choix ci-dessous remplacent les recommandations des §1 à §4 tant qu'aucun domaine n'est acheté.

| Élément | Choix retenu |
|---|---|
| Adresse | `https://adiane.vercel.app` (`SITE_URL`). L'ancienne adresse `mon-portfolio-alpha-orpin.vercel.app` répond toujours ; canonical, Open Graph et sitemap pointent vers `adiane.vercel.app`. |
| Code | Dépôt GitHub **public** `aminata-byte/mon_portfolio`, branche `main`. Un push sur `main` déclenche le déploiement Vercel (plan Hobby). |
| Build | `prisma generate && next build` : le cache Vercel saute le `postinstall`. |
| Base | Neon (production). Migrations : `prisma migrate deploy` avec l'adresse directe, avant le push du code qui en dépend. |
| Authentification | Seconde application Clerk « portfolio en ligne », **instance de développement** (`pk_test_` / `sk_test_`) : une instance de production Clerk exige un domaine à soi. Accès par invitation uniquement, connexion Google uniquement. Le proxy et le `ClerkProvider` ne s'appliquent qu'à `/admin` (pas de handshake Clerk sur le site public). |
| Compte admin | Invitation envoyée depuis le Dashboard Clerk (Users → Invitations), acceptée avec Google ; rôle donné dans le Dashboard (utilisateur → Metadata → Public : `{"role":"ADMIN"}`), équivalent de `pnpm admin:provision`. |
| Fichiers | Store Vercel Blob `mon-portfolio-blob`, accès **public**, région iad1, relié au projet (`BLOB_READ_WRITE_TOKEN`). Téléversement et retrait d'une couverture vérifiés en production. |
| Indexation | `SITE_INDEXABLE=true` depuis le 2026-12-14 (validation d'Aminata) : `robots.txt` ouvert, plus de `noindex` sur les pages publiques. |

Leçon : la page « API keys » de Clerk affiche la clé secrète masquée (`••••`). Copier ce texte masqué donne une valeur de même longueur mais invalide ; le middleware répond alors `x-clerk-auth-reason: unexpected-error` et renvoie vers `/admin/login`. Copier la clé avec le bouton de copie de la section « Secret keys », et sur Vercel supprimer puis recréer la variable plutôt que l'éditer.

Reste à faire : politique de sauvegarde et procédure d'incident (§3) ; acheter un domaine et passer sur une instance Clerk de production (`pk_live_`) si le site doit durer.

## 1. Décisions à prendre d'abord

| # | Décision | Options | Recommandation |
|---|---|---|---|
| D1 | Nom de domaine | Acheter un domaine (ex. `.com`, `.dev`, `.sn`) ; ou rester sur `*.vercel.app` | Acheter un domaine : l'instance Clerk de production l'exige, et l'adresse est plus professionnelle. |
| D2 | Hébergement du code | Dépôt GitHub **privé** relié à Vercel ; ou déploiement direct depuis l'ordinateur (Vercel CLI) | GitHub privé : historique, retour arrière facile, déploiement automatique et contrôles (CI). Le projet n'est pas encore un dépôt Git. |
| D3 | Contenu de la base de production | Copier les contenus validés de la base locale (projets, compétences, parcours, paramètres, CV ; **sans** les messages) ; ou relancer l'import du CV puis tout republier dans le CMS | Copier la base locale : c'est le contenu déjà relu et publié. |
| D4 | Adresse de contact publique | Garder l'email personnel affiché ; ou créer une adresse dédiée (ex. contact@domaine) | Au choix d'Aminata (publication déjà validée le 2026-12-13). |

## 2. Comptes et services — [A]

1. [ ] **Domaine** (D1) : acheter le domaine chez un registraire.
2. [ ] **GitHub** (D2) : créer un dépôt **privé** vide ; l'agent y pousse le code.
3. [ ] **Vercel** : créer le projet (import du dépôt GitHub), relier le domaine, suivre les instructions DNS de Vercel.
4. [ ] **Neon** : créer un projet ou une branche **de production**, distinct de la base de test. Récupérer deux adresses : *pooled* (pour le site) et *direct* (pour les migrations). Ne jamais les coller dans le chat.
5. [ ] **Clerk — instance de production** : dans l'application « AD », créer l'instance Production, renseigner le domaine, ajouter les enregistrements DNS demandés par Clerk.
   - Connexion **Google uniquement** ; « Sign-up with email » et « Sign-in with email » **désactivés** (le compte de test E2E n'existe qu'en développement).
   - Inscription en mode **restricted**.
   - Google en production demande des identifiants OAuth propres : créer un client OAuth dans Google Cloud Console (URL de redirection fournie par Clerk) et coller l'ID et le secret dans Clerk.
6. [ ] **Vercel Blob** : Vercel → Storage → créer un store Blob et le relier au projet (crée `BLOB_READ_WRITE_TOKEN`).
7. [ ] **Variables d'environnement** Vercel (environnement *Production*) : voir §4.
8. [ ] **Compte admin de production** : se connecter une première fois avec Google n'est pas possible (inscription restreinte) → inviter son adresse depuis le Dashboard Clerk de production, accepter l'invitation, puis l'agent attribue le rôle ADMIN (`pnpm admin:provision <email>` avec la clé de production).

## 3. Code avant lancement — [C]

- [x] Autoriser les images Vercel Blob dans `next.config.ts` (`images.remotePatterns`) : sinon une couverture téléversée en production ne s'affiche pas.
- [x] En-têtes de sécurité HTTP (doc 02 §2) : `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` et CSP `frame-ancestors 'none'; base-uri 'self'; object-src 'none'`, `Permissions-Policy`, HSTS (`next.config.ts`). CSP complète (scripts) à évaluer plus tard avec Clerk.
- [x] Workflow CI (`.github/workflows/ci.yml` : lint, typecheck, format, migrations, tests, build). [A] Ajouter le secret de dépôt GitHub `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (clé `pk_test_` de développement) pour le build de la CI.
- [x] Dépôt Git local prêt (branche `main`, fins de ligne LF, aucun secret suivi) ; reste à le relier au dépôt GitHub privé et à pousser.
- [ ] Si D3 = copie : script de copie des contenus local → production (sans messages, sans données de test), relu avant exécution.
- [ ] Politique de sauvegarde et procédure d'incident (doc 02 §7) : restauration Neon, retour à un déploiement précédent sur Vercel, révocation d'une session admin dans Clerk.

## 4. Variables d'environnement de production

| Variable | Valeur | Source |
|---|---|---|
| `DATABASE_URL` | adresse Neon **pooled** de production | Neon |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_live_…` | Clerk (instance Production) |
| `CLERK_SECRET_KEY` | `sk_live_…` | Clerk (instance Production) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/admin/login` | fixe |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | `/admin` | fixe |
| `SITE_URL` | `https://<domaine>` | D1 |
| `SITE_INDEXABLE` | `false` au premier déploiement, `true` après validation | §6 |
| `CONTACT_IP_SECRET` | nouvelle valeur aléatoire (64 caractères hex), **différente** de la locale | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `BLOB_READ_WRITE_TOKEN` | créé par Vercel | Vercel Blob |

Jamais de secret dans le dépôt, le chat ou les logs. Les clés de développement (`pk_test_`, `sk_test_`) ne doivent pas être utilisées en production.

## 5. Jour J — ordre des opérations

1. [C] Contrôles locaux verts : `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm build`, `pnpm test:e2e`.
2. [C] Migrations sur la base de production avec l'adresse **directe** : `prisma migrate deploy` (jamais `migrate dev`, jamais `migrate reset`, jamais le seed de démonstration).
3. [C] Contenus (D3) : copie ou import, puis vérification des comptes (11 projets publiés, compétences, parcours, paramètres, CV).
4. [A]/[C] Premier déploiement Vercel avec `SITE_INDEXABLE=false`.
5. [A]/[C] Compte admin de production (§2.8).
6. Vérifications (§6).
7. [A] Validation finale, puis `SITE_INDEXABLE=true` et redéploiement.

## 6. Vérifications après déploiement

- [ ] Accueil, pages projets, 404, `robots.txt`, `sitemap.xml`, image de partage `/og-image`, favicon.
- [ ] Liens LinkedIn et GitHub, téléchargement du CV, coordonnées.
- [ ] Formulaire de contact : un message de test arrive dans le CMS, puis supprimé.
- [ ] CMS : connexion Google, accès refusé sans session, modification d'un texte puis retour arrière, remplacement du CV sur Vercel Blob, image de couverture téléversée visible.
- [ ] Mobile, tablette, desktop ; navigation clavier.
- [ ] Partage d'un lien (LinkedIn ou WhatsApp) : titre, description et image corrects.
- [ ] Après `SITE_INDEXABLE=true` : `robots.txt` ouvert et plus de `noindex` sur les pages publiques.

## 7. Contenus à vérifier avant publication — [A]

- [x] Démos « Gestion de livres » (Render, ne démarre pas) et « Plateforme RH » (« 0 poste ouvert ») : liens conservés tels quels ; Aminata corrigera ces démos dans leurs propres projets (décision du 2026-12-13).
- [ ] Relecture finale des textes (accroche, présentation, projets, parcours) dans le CMS.

## 8. Limites connues au lancement

- Aucun email n'est envoyé à la réception d'un message (V1) : consulter le CMS (compteur « non lus »).
- Une page projet introuvable répond 200 avec `noindex` (ADR-011).

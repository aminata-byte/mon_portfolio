# Vision produit et périmètre

## 1. Vision
Créer un portfolio professionnel pour **AMINATA DIANE** qui présente son identité, ses compétences, ses projets et son parcours avec une expression éditoriale, élégante, sobre et créative.

Signature : **« Développer avec sens. Créer avec intention. »**
Valeurs : **Rigueur · Créativité · Intégrité**.
Les valeurs personnelles et islamiques doivent être perceptibles dans le ton et les choix éditoriaux, sans symboles religieux utilisés comme décoration.

## 2. Utilisateurs et rôles
| Rôle | Accès | Capacités |
|---|---|---|
| Visiteur | Site public | Consulter les pages, ouvrir les projets, télécharger le CV publié, envoyer un message, suivre les liens externes |
| Administrateur | `/admin` | Se connecter, gérer tous les contenus, consulter les messages, modifier les paramètres et le CV |

V1 : un seul rôle applicatif `ADMIN`. Ne pas construire un RBAC multi-rôle prématuré. Le modèle doit toutefois éviter de coder en dur l'identité de l'administrateur dans les règles métier.

## 3. Périmètre du site public
- Accueil : Hero, introduction courte, sélection de compétences, projets mis en avant, aperçu du parcours, appel au contact.
- À propos : présentation éditoriale, principes de travail et informations confirmées.
- Compétences : catégories et technologies/outils, avec niveau uniquement si validé et utile.
- Projets : liste filtrable si le volume le justifie ; détail par projet avec contexte, rôle, contribution, stack, visuels et liens.
- Expériences : expériences professionnelles, missions et périodes vérifiées.
- Formation : diplômes et formations vérifiés.
- Contact : formulaire, liens professionnels et coordonnées publiques choisies.
- CV : document téléchargeable, version publiée par l'administrateur.

La navigation peut rester une navigation one-page avec ancres en V1, mais les détails de projets doivent disposer d'URL dédiées partageables et indexables.

## 4. Périmètre CMS
- Tableau de bord : résumé opérationnel, contenu récent, messages non lus, raccourcis. Ne pas afficher de métriques de fréquentation sans fournisseur analytics réellement connecté.
- Projets : créer, modifier, prévisualiser, publier/dépublier, supprimer avec confirmation ; gérer image de couverture, galerie, catégorie, technologies, ordre et mise en avant.
- Compétences : gérer catégories, technologies, libellés et ordre d'affichage.
- Expériences : CRUD, dates, poste, organisation, description, ordre et visibilité.
- Formation : CRUD, établissement, diplôme, dates, description et visibilité.
- À propos : modifier les blocs de présentation et la signature secondaire.
- Messages : consulter, marquer lu/non lu, archiver et supprimer ; ne pas permettre de réponse email depuis le CMS en V1.
- CV / Documents : remplacer le CV, conserver le document publié et contrôler le type/taille.
- Paramètres : identité du site, titre, description SEO, liens sociaux, email public, statut du site si utile.

## 5. Hors périmètre V1
- Multi-administrateurs et permissions granulaires.
- Blog, commentaires, newsletter et espace membre.
- Traduction multilingue avec workflow éditorial.
- Analytics propriétaire avancé, heatmaps ou tracking comportemental.
- Constructeur de pages libre / drag-and-drop.
- Intégrations CRM, emailing ou stockage documentaire complexe.
- Éditeur WYSIWYG riche tant qu'un champ structuré/Markdown suffit.

## 6. Principes de publication
- Un contenu non publié n'est jamais visible publiquement.
- Le statut et la date de publication sont gérés côté serveur.
- Les contenus supprimés ne doivent plus être accessibles publiquement ; prévoir confirmation côté CMS.
- Les contenus mis en avant doivent être publiés.
- Les URLs de projet reposent sur un slug unique.
- Les liens externes s'ouvrent de façon sûre (`rel="noopener noreferrer"` si nouvel onglet).
- Les données personnelles ne sont publiées qu'après validation explicite.

# Spécifications fonctionnelles V1

## 1. Site public

### Accueil
Objectif : comprendre rapidement qui est Aminata, ce qu'elle sait construire et comment la contacter.
Ordre recommandé : navigation ; Hero ; introduction/à propos ; compétences sélectionnées ; projets mis en avant ; aperçu expériences/formation ; contact ; footer.
Le Hero utilise une composition graphique sans portrait ni photographie de fond : typographie expressive, monogramme AD, formes abstraites, tracé et vague fluide. La vague peut déborder sur la section suivante, sans multiplier les courbes ailleurs.
Contenu court : une accroche principale, une phrase de proposition de valeur et un CTA principal vers les projets ou le parcours. Éviter les paragraphes longs.

### À propos
Présentation concise, éditoriale et vérifiée. Les principes Rigueur, Créativité et Intégrité peuvent être présentés sans pictogrammes obligatoires. Pas de portrait en V1.

### Compétences
Afficher les compétences par catégories (ex. développement web, mobile, backend, outils) selon les données réelles. Éviter les jauges de niveau artificielles. Les technologies sont des libellés textuels, éventuellement accompagnés de logos uniquement si cela améliore réellement la compréhension.

### Projets — liste
Chaque projet publié comporte titre, résumé court, image de couverture, catégorie, technologies et slug. Les visuels doivent montrer des captures ou compositions crédibles de l'interface réelle ; ne pas générer de faux écrans qui prétendent être le produit réel.

### Projet — détail
Afficher : titre, résumé, contexte/problème, rôle et contribution, fonctionnalités principales, stack, galerie, liens (démo/code) si disponibles. Chaque bloc est optionnel s'il n'existe pas de donnée validée. Ne pas inventer de résultats chiffrés.

### Expériences et formation
Présenter les éléments en ordre chronologique inverse par défaut. Les dates ouvertes sont autorisées pour les expériences en cours. Les dates et descriptions sont administrables.

### Contact
Champs : nom, email, sujet facultatif, message. Validation client pour l'UX et validation serveur stricte. Afficher un retour de succès neutre ; en cas d'échec, conserver le texte saisi si possible. Ajouter honeypot et limitation de débit. Pas de promesse de réponse automatique.

## 2. CMS

### Authentification
- Page de connexion dédiée sous `/admin/login`.
- Pas d'inscription publique.
- Accès refusé par défaut à toute route CMS non authentifiée.
- Vérification du rôle `ADMIN` côté serveur, pas seulement par middleware ou masquage UI.
- Prévoir une stratégie de création du premier administrateur via script/commande sécurisée documentée, jamais via endpoint public.
- Déconnexion invalide la session.

### Tableau de bord
- Résumés : nombre de projets publiés, compétences, expériences, formations et messages non lus.
- Contenus récents et activité récente uniquement si les données sont disponibles.
- Actions rapides vers les créations principales.
- Aperçu du site avec lien vers le site public.
- Ne pas présenter des nombres d'audience ou graphiques si aucune source analytics n'est connectée.

### CRUD éditorial
Chaque module suit un pattern cohérent : liste avec recherche/filtre si nécessaire ; création/édition dans une page ou un drawer selon complexité ; validation ; sauvegarde ; feedback ; prévisualisation ; publication.
Les suppressions sont confirmées. Les erreurs de validation sont affichées près des champs. Les formulaires conservent les valeurs en cas d'erreur serveur.

### Messages
Statuts : `UNREAD`, `READ`, `ARCHIVED`. Un message comprend nom, email, sujet optionnel, corps, date de réception, statut et métadonnées minimales anti-spam. L'interface permet lecture, changement de statut, archivage et suppression.

### Documents/CV
Un seul CV courant est publié en V1. Le CMS permet remplacement et aperçu/téléchargement. Contrôler MIME réel, extension, taille maximale configurable et nom de fichier. Le stockage binaire ne doit pas être dans PostgreSQL. Le fournisseur de stockage doit être décidé avant implémentation.

## 3. États communs
Chaque page de liste doit gérer : chargement, liste vide, résultats, recherche sans résultat, erreur de chargement, erreur de mutation et confirmation de succès.
Les boutons de mutation empêchent les doubles soumissions. Les erreurs techniques ne révèlent jamais les détails internes.

## 4. SEO et partage
- Métadonnées title/description par page et par projet.
- Open Graph/Twitter card avec image contrôlée.
- Sitemap XML et robots.txt.
- URLs canoniques et slugs stables.
- Données structurées uniquement si elles sont exactes et pertinentes.

## 5. Critères d'acceptation globaux
- Un visiteur peut naviguer sans compte et accéder uniquement aux contenus publiés.
- Un administrateur peut gérer les contenus de bout en bout depuis le CMS.
- Une modification publiée se reflète sur le site public sans intervention dans le code.
- Les contenus non publiés et les messages restent privés.
- Le site fonctionne au clavier et sur mobile/tablette/desktop.
- Aucune donnée biographique ou statistique non confirmée n'est publiée.

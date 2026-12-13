# Direction artistique et règles UX/UI

## 1. Identité
- Nom : AMINATA DIANE.
- Monogramme : AD.
- Signature : « Développer avec sens. Créer avec intention. »
- Valeurs : Rigueur · Créativité · Intégrité.
- Positionnement : portfolio personnel professionnel, éditorial, élégant, sobre et créatif.

## 2. Palette de travail
Les références montrent une palette bleu nuit, beige, doré et ivoire. Valeurs proposées pour démarrer, à ajuster par le designer après tests de contraste :
| Token | Valeur | Usage |
|---|---|---|
| Navy | `#101D32` | Fonds forts, navigation, footer |
| Beige | `#EAE2D4` | Sections claires |
| Gold | `#B89A62` | Accents, traits, détails et CTA ponctuels |
| Ivory | `#FAF9F6` | Fond clair principal |
| Ink | `#172235` | Texte sur fond clair |

Le doré ne doit pas être utilisé pour du texte petit si le contraste est insuffisant.

## 3. Typographies
- Titres : Playfair Display ou une alternative sous licence adaptée.
- Texte : Inter.
- Code / détails techniques : JetBrains Mono uniquement si pertinent.
- Échelle typographique responsive, titres éditoriaux généreux mais sans sacrifier la lisibilité.

## 4. Principes de composition
- Le Hero est le seul espace où les courbes et vagues sont un motif dominant.
- Aucun portrait ni photo de personne dans la direction actuelle.
- Pas de photographie plein écran en arrière-plan du Hero. Créer un visuel graphique original : composition typographique, formes abstraites, monogramme, tracés, profondeur subtile ou illustration géométrique liée à la création numérique.
- Après le Hero : grilles droites, colonnes, séparateurs fins et rythme éditorial.
- Les projets doivent avoir de vrais aperçus visuels de leurs interfaces (captures fournies/validées) ; éviter les simples cartes commerciales et les faux mockups décoratifs.
- Le contenu doit être concis. Une section = une idée dominante, pas une accumulation de paragraphes.
- Les images de référence ne dictent ni le layout exact, ni la densité, ni le choix des composants.

## 5. Interdits de design
- Pas de portrait.
- Pas de photo d'ambiance en fond du Hero.
- Pas de courbes répétées sur toutes les sections.
- Pas de dégradés omniprésents, glassmorphism gratuit, blobs, étoiles décoratives répétées ou motifs IA génériques.
- Pas de grille de badges/pills pour afficher toutes les technologies.
- Pas de cartes imbriquées ni de contour sur chaque élément.
- Pas de faux KPI, faux graphiques ou métriques sans source réelle dans le CMS.
- Pas de gros blocs de texte ni de CTA multiples concurrents.

## 6. Motion design
Direction validée par Aminata le 2026-12-13 : « créatif mais élégant ». Le mouvement rend la page vivante tout en restant au service de la lecture.
- Hero : titre dévoilé ligne par ligne derrière un masque, monogramme qui se pose, filets et vague tracés ; joué une fois au chargement, sans attendre le JavaScript.
- Sections : apparition au scroll, une seule fois. Titres dévoilés depuis leur ligne de base, filets dorés tracés de gauche à droite, blocs en montée douce, listes en cascade (80 ms d'écart).
- Projets : captures dévoilées de bas en haut avec un léger dézoom ; au survol ou au focus, zoom très léger de la capture, soulignement doré tracé sous le titre, flèche qui glisse.
- En-tête : fin filet doré de progression de lecture (animation liée au défilement, navigateurs compatibles seulement).
- CMS : transitions courtes et fonctionnelles, feedback clair sur les actions.
- Pas de parallaxe, de défilement horizontal, de curseur personnalisé ni d'animation en boucle.
- Le contenu n'est jamais masqué sans JavaScript ; un filet de sécurité le réaffiche si le script ne démarre pas.
- Respecter `prefers-reduced-motion` : aucune apparition ni animation, contenu affiché immédiatement.
- Mise en œuvre : `src/components/motion/` (attribut `data-reveal`) et `src/app/globals.css`, sans dépendance.

## 7. Responsive et accessibilité
- Mobile-first ; vérifier au minimum 360 px, 768 px et 1280 px.
- Navigation mobile utilisable au clavier et au lecteur d'écran.
- Contraste WCAG AA visé pour le texte courant.
- Focus visible, zones tactiles suffisantes, champs labellisés, erreurs associées aux champs.
- Ne pas transmettre une information uniquement par la couleur ou le mouvement.

## 8. CMS
Le CMS doit rester un outil de travail sobre : sidebar stable, contenu prioritaire, tables/listes lisibles, formulaires clairs, actions explicites. L'esthétique du portfolio est reprise par la palette et la typographie, sans transformer le back-office en page marketing.

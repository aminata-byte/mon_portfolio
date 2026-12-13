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
- Motion au service de la hiérarchie, de la découverte et du feedback, pas comme décoration continue.
- Hero : entrée typographique sobre, tracé/vague avec animation lente facultative ; aucun mouvement qui gêne la lecture.
- Sections : apparition discrète au scroll, une seule fois et sans décalage excessif.
- Projets : hover subtil (élévation très légère, image ou détails), interaction clavier équivalente.
- CMS : transitions courtes et fonctionnelles, feedback clair sur les actions.
- Durées courtes et cohérentes ; éviter parallaxe complexe, curseurs custom et animation permanente.
- Respecter `prefers-reduced-motion`; dans ce cas, désactiver les animations non essentielles.

## 7. Responsive et accessibilité
- Mobile-first ; vérifier au minimum 360 px, 768 px et 1280 px.
- Navigation mobile utilisable au clavier et au lecteur d'écran.
- Contraste WCAG AA visé pour le texte courant.
- Focus visible, zones tactiles suffisantes, champs labellisés, erreurs associées aux champs.
- Ne pas transmettre une information uniquement par la couleur ou le mouvement.

## 8. CMS
Le CMS doit rester un outil de travail sobre : sidebar stable, contenu prioritaire, tables/listes lisibles, formulaires clairs, actions explicites. L'esthétique du portfolio est reprise par la palette et la typographie, sans transformer le back-office en page marketing.

# Design system — INIT-04

Statut : implémenté le 2026-12-13, à valider. Revue visuelle : `/styleguide` (développement uniquement).

## Sources
- Couleurs : `src/lib/design/tokens.ts` (source de vérité), reprises dans le bloc `@theme` de `src/app/globals.css`. Le test `tests/unit/design-tokens.test.ts` vérifie la concordance et les contrastes.
- Composants de base : `src/components/ui/` (Button/ButtonLink, TextLink, Eyebrow/SectionIntro, TextField/TextAreaField, Monogram).
- Shell public : `src/components/public/` (en-tête, menu mobile, pied de page) et `src/app/(public)/layout.tsx`.
- Shell CMS : `src/app/admin/(protected)/layout.tsx` et `src/components/admin/admin-nav.tsx`.

## Palette et règles de contraste
| Token | Valeur | Règle |
|---|---|---|
| navy | `#101D32` | Fonds forts, en-tête, pied de page |
| ink | `#172235` | Texte sur fond clair |
| ink-muted | `#4A5466` | Texte secondaire sur fond clair |
| ivory | `#FAF9F6` | Fond clair principal, texte sur navy |
| beige | `#EAE2D4` | Sections claires alternées |
| gold | `#B89A62` | Texte et focus **uniquement sur navy** ; filets décoratifs partout |
| gold-deep | `#7D5F2E` | Ajouté : accent texte sur ivoire/beige (AA) |
| mist | `#AEB6C4` | Ajouté : texte secondaire sur navy |
| danger | `#9F2D20` | Ajouté : erreurs de formulaire |

Le doré d'origine n'atteint que 2,55:1 sur ivoire : il ne sert jamais de texte sur fond clair. Les couples autorisés et leurs ratios sont listés dans `tokens.ts` et sur `/styleguide`. Pas d'opacité sur les couleurs de texte (`text-ink/80`…) : utiliser les tokens nommés.

## Typographie
Playfair Display (titres, italique pour l'accent), Inter (texte). Échelle fluide 360 → 1280 px : `text-display`, `text-h1`, `text-h2`, `text-h3`, `text-lead`, `text-eyebrow`. JetBrains Mono n'est pas chargé tant qu'aucun contenu technique ne l'exige.

## Grille et rythme
- `container-page` : largeur max 76rem, marges latérales fluides (20 → 48 px).
- `py-section` : rythme vertical des sections (64 → 120 px).
- Sections alternées ivoire / navy / beige ; grille 5/7 colonnes à partir de `lg`. Aucune courbe hors du Hero (PUB-01).
- Direction « éditorial enrichi » (validée le 2026-12-14) :
  - chaque section porte un grand numéro serif en contour (01 → 06, `SectionNumber`, décoratif et `aria-hidden`) ;
  - mise en page `split` (en-tête collant à gauche sur 4 colonnes, contenu sur 8) ou `stack` ;
  - Expériences et Formation partagent une même bande, sur deux colonnes ;
  - projets mis en avant avec capture : grandes rangées image + texte qui alternent de côté ; sans capture : colonnes de texte numérotées ;
  - le Hero se termine par une bande de repères factuels (Basée à, Formation, Recherche), issue des seules données publiées, sur une trame de filets verticaux.

## Interaction et accessibilité
- Focus visible : contour ink sur fond clair, doré dans les zones `.on-dark`.
- Boutons : hauteur minimale 44 px. Un seul CTA principal par écran.
- Menu mobile (< 1024 px) : bouton texte « Menu » avec `aria-expanded`, fermeture par Échap, lien choisi ou passage en desktop.
- Liens d'évitement « Aller au contenu » sur le site et le CMS.
- Mouvement : transitions d'interface de 200 ms, apparitions au scroll de 800 à 1 200 ms, courbe `ease-editorial` ; variantes `data-reveal` : `up`, `rise`, `line`, `image`, `stagger` (voir direction artistique, § 6). Tout est neutralisé par `prefers-reduced-motion`.

## Décisions à valider
- Couleurs ajoutées : gold-deep, mist, danger.
- Monogramme « AD » typographique provisoire, en attendant le fichier logo.

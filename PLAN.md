# Refonte du design AGORA — une seule identité éditoriale, zéro valeur magique

**Objectif** : remplacer 304 couleurs codées en dur et l'absence de système par un design system
tokenisé (direction « éditoriale sombre premium »), appliqué d'abord à l'accueil comme écran de
référence.
**Critère de succès vérifiable** : `grep '#[0-9a-fA-F]\{6\}' app/page.tsx components/ui/*` → **0**
occurrence, et capture Playwright de `/` sans défaut de contraste, de focus ni de débordement.

## Stack technique

| Élément | Valeur |
|---|---|
| Front | Next.js 16.1.6 (App Router) + React 19.2.3 + Tailwind 4 (`@theme inline`) |
| Back / API | NestJS 11 + Drizzle (inchangé, `localhost:3001`) |
| Base | PostgreSQL 17.2 portable + Redis (environnement de démo local) |
| Design | Direction « éditoriale sombre premium » ; polices locales Quadrillion Sb (display) + Bastore (wordmark) ; DM Sans (texte) ; accent unique laiton `#E3C68B` ; couleurs de zones désaturées |
| Plan | Ce fichier (`PLAN.md`), ancre locale |

## Alcance

### Dentro
- Tokens : couleurs, typographie (échelle fluide), espacement, rayons, ombres, motion.
- Primitives UI réutilisables dans `components/ui/` (Button, Badge, Card, SectionHeading) au format
  shadcn (props + variantes), basées sur tokens uniquement.
- Accueil `/` refondu : Hero, bandeau ticker, zones, à la une, débats, annonces, stats, CTA.
- Bandeau de marque et pied de page alignés sur le nouveau système.
- **F3** : écran article (`/pulse/[slug]`) — coquille tokenisée, corps de texte typographié
  (`.prose-agora`), blocs Thermomètre / Verdict / commentaires et barre d'auteur alignés.
- **F4** : barres latérales de section (Pulse, Savoir, Avis, Place, Forum, défaut) — un seul
  panneau et un seul rail réutilisés, icônes `lucide-react`, zéro couleur de palette.

### Fuera de alcance (à ne pas faire dans ce lot)
- Les autres routes (forum, avis, place, profil, recherche, admin) : lots suivants.
- Toute logique métier, tout `fetch`, tout hook de données : le câblage reste identique.
- Changement de stack, de routeur ou de bibliothèque de composants.

## Casos límite

| Cas | Comportement attendu | Réf |
|---|---|---|
| API indisponible / base vide | Squelettes puis états vides explicites, jamais de trou visuel | → F2 |
| Titre d'article très long (>120 car.) | Troncature sur 2 lignes avec ellipse, hauteur réservée `min-h-[2lh]` (aucune demi-ligne visible) | → F2 |
| Image de couverture absente | Fond dégradé tokenisé + libellé de zone lisible | → F2 |
| Image de couverture refusée par l'hôte amont (403) | L'image se retire d'elle-même, le dégradé tokenisé reste : jamais de texte alternatif sur la mise en page | → F2 |
| Focus clavier | Anneau visible sur tout élément interactif (`:focus-visible` tokenisé) | → F1 |
| Contraste texte/fond | ≥ 4.5:1 pour le texte courant, ≥ 3:1 pour le texte large | → F1 |
| `prefers-reduced-motion` | Animations décoratives neutralisées | → F1 |
| Mobile ≤ 380 px | Aucun débordement horizontal, typo fluide | → F2 |

## Funcionalidades

| Nom | Description | État | Subpage |
|---|---|---|---|
| Système de design | Tokens + typographie + primitives `components/ui/` | Terminado | F1 |
| Accueil refondu | Écran de référence appliquant le système | Terminado | F2 |
| Écran article | `/pulse/[slug]` : coquille, corps typographié, blocs Thermomètre/Verdict, commentaires | Terminado | F3 |
| Barres latérales | Rails de section (Pulse, Savoir, Avis, Place, Forum, défaut) sur un panneau unique | Terminado | F4 |
| Cartes partagées | `SharePanel`, `HallOfFameCard`, `ChaosCard` sur les tokens | Terminado | F5 |
| Explorateur d'articles | `/articles` : en-tête `h1`, filtres, grille, pagination | Terminado | F6 |
| Recherche | `/recherche` : formulaire, historique, 4 sections de résultats sur données réelles | Terminado | F7 |
| Tokenisation complète | Tout le front servi : 0 palette / 0 hex / 0 SVG, 16 routes vérifiées | Terminado | F8 |

## Arquitectura y seguridad

- `app/globals.css` : **source unique** des tokens (`:root`, `@theme inline`). Aucune couleur en
  dur ailleurs.
- `components/ui/` : présentation pure, aucune donnée, aucun `fetch`.
- `lib/utils.ts` : `cn()` (clsx + tailwind-merge) pour composer les classes.
- Pas de secret, pas d'appel réseau ajouté, pas de dépendance lourde (3 paquets : clsx,
  tailwind-merge, lucide-react).

## Riesgos

| Risque | Mitigation |
|---|---|
| Casser une animation existante en réécrivant `globals.css` | Chaque bloc `@keyframes`/`.animate-*` existant est conservé tel quel |
| Régression de données sur l'accueil | Aucune modification des hooks `useAutoRefresh`/`useLiveFeed` ni des fonctions `fetch*` |
| Polices Google bloquées par la CSP | `style-src`/`font-src` élargis à `fonts.googleapis.com`/`fonts.gstatic.com` ; polices locales en secours |
| Diff énorme non relu | Application par lots, vérification Playwright après chaque écran |

## Registro de avance

- 2026-12-09 : audit du design existant (138 `.tsx`, 304 hex, 46 teintes, 7 tokens, 0 shadcn) ;
  décisions prises (direction éditoriale sombre premium, design system + accueil, code direct,
  plan local).
- 2026-12-10 : F1 et F2 terminés et vérifiés (0 hex dans l'accueil, 0 débordement à 1440/768/380,
  contrastes AA mesurés, `tsc --noEmit` et `next build` verts). Rien n'est commité : deux lots
  restent à séparer (build/démo et refonte design).
- 2026-12-10 (2ᵉ passe) : re-vérification section par section (débats, communauté, Hall of Fame) →
  5 défauts de contenu corrigés (chiffres inventés, suffixe « + », podium fabriqué, carrousel sans
  affordance, cartes sans relief). Console : plus **aucune** erreur sauf les 5 `404` de prefetch des
  routes mortes du footer (preexistantes, listées ci-dessus comme suite hors périmètre).
- 2026-12-10 : lots commités séparément — `chore(build)` (socle qui fait construire et tourner la
  démo) puis `feat(ui)` (design system + accueil). Rien n'est poussé sur `origin/main`
  (`kevsi/agoraLast`) à ce stade.

---

## F1 — Système de design

**Objectif** : fournir un socle de tokens et de primitives qui rend toute couleur en dur inutile.

### Descripción
L'app expose un jeu de variables CSS (couleurs sémantiques, échelle typographique fluide,
espacements, rayons, ombres, durées) consommées par Tailwind via `@theme inline`, plus quatre
primitives `components/ui/` au format shadcn (variantes, `cn()`, `focus-visible`, `disabled`).

### Criterios de aceptación
- Tous les tokens exposés sous `--color-*`/`--font-*` dans `@theme inline` → vérifié par lecture de `app/globals.css`
- Contraste texte ≥ 4.5:1 → vérifié par calcul (WCAG) sur les paires mesurées : `ink`/`bg` **17.27**, `ink-muted`/`bg` **8.62**, `ink-muted`/`surface-2` **7.63**, `ink-subtle`/`bg` **5.60**, `ink-subtle`/`surface-2` **5.29**, `accent`/`bg` **11.98**, `accent-ink`/`accent` **11.32**
- Chaque primitive a un état `hover`, `focus-visible`, `disabled` → vérifié par Playwright (`main a[href="/auth/register"]` : fond `rgb(227,198,139)`, hover 90 %, anneau `2px solid rgb(227,198,139)`)
- Aucune valeur hexadécimale dans les primitives livrées → vérifié par `grep` : `button-styles.ts`, `card.tsx`, `section-heading.tsx` = **0** (le `Badge.tsx` historique, encore à 6 couleurs nommées, relève du lot suivant)
- `prefers-reduced-motion` neutralise les animations décoratives → vérifié par lecture CSS (`@media (prefers-reduced-motion: reduce)`) + émulation Playwright

### Pasos
1. Réécrire le bloc `:root` + `@theme inline` de `app/globals.css` (tokens sémantiques + conservation des `--pulse/--savoir/--avis/--place/--forum`).
2. Ajouter le bloc `@media (prefers-reduced-motion: reduce)`.
3. Créer `lib/utils.ts` (`cn`).
4. Créer `components/ui/button-styles.ts`, `card.tsx`, `section-heading.tsx` (format shadcn : `cn()`, variantes, `focus-visible`, `disabled`). Le `Badge.tsx` existant est conservé tel quel (API `color` toujours consommée par d'autres écrans) et migrera avec son lot.
5. Élargir la CSP (`style-src`/`font-src`) pour les polices.
6. Vérifier `tsc --noEmit`.

### Archivos tocados
`agora/app/globals.css`, `agora/lib/utils.ts`, `agora/components/ui/{button-styles.ts,card.tsx,section-heading.tsx}`, `agora/next.config.ts`, `agora/package.json`

### Registro de avance
- 2026-12-09 : lot ouvert.
- 2026-12-10 : tokens + 4 primitives livrés ; contraste recalculé et `--ink-subtle` relevé de `#7C7367` (4.24:1 sur `bg`, sous AA) à `#918779` (5.60:1) ; `tsc --noEmit` = 0, `next build` = 0. *Reste hors F1 : 29 hex dans les anciens `ArticleAuthor/EmptyState/ErrorState` (lots suivants).*


---

## F2 — Accueil refondu (écran de référence)

**Objectif** : l'accueil applique le système F1, sans qu'aucune logique de données ne change.

### Descripción
Hero éditorial, bandeau d'actualités, grille des zones, « à la une », débats, annonces, statistiques
et appel à l'action — reconstruits avec les tokens et les primitives, hiérarchie typographique
unique, accent laiton utilisé avec parcimonie.

### Criterios de aceptación
- Zéro couleur en dur dans `app/page.tsx` → vérifié par `grep` = **0**
- Les articles de l'API s'affichent (3 « à la une » + 5 tendances = 8 cartes) → vérifié par comptage DOM Playwright : `featuredTitles=3`, `trendingTitles=5`, `annonces=6`, `debats=4`
- Aucun débordement horizontal à 1440 px, 768 px et 380 px → vérifié par Playwright : `overflow = 0` aux trois largeurs (`scrollWidth == clientWidth`)
- États hover/focus visibles sur CTA et cartes → vérifié par capture : hover `oklab(0.8376 … / 0.9)`, focus `outline 2px solid rgb(227,198,139)`
- État vide explicite si l'API ne répond pas → vérifié par lecture du JSX (`debates.length === 0`, `articles.length === 0` avec message)
- Câblage données inchangé → vérifié par `git diff` (aucune fonction `fetch*` modifiée)
- Menu de zone du header fermé au chargement, ouvert au survol, fermé à la sortie → vérifié par Playwright : `aria-expanded=false` (au repos) → `true` (survol) → `false` (sortie)
- Carrousel de débats : affordance explicite et réelle → vérifié par Playwright : `scrollLeft 0 → 240 (max) → 0` via les boutons « Débats suivants / précédents », anneau de focus `2px solid` (rgb 205,185,147 sur surface-1)
- Aucun chiffre inventé sur l'écran → vérifié par `grep` (plus aucun `12 000`, `850`, `+12k`, `@userN` de secours) et par comptage réel : stats API **8 / 700 / 1**, rendues sans suffixe « + »
- Hall of Fame sans contributeur classé : état vide explicite, jamais de pseudo de secours → vérifié par lecture JSX + capture (l'API renvoie `topUsers: []`)
- Widget « Rejoins AGORA » : aucune statistique marketing codée en dur → vérifié par `grep` = 0

### Pasos
1. Recomposer `app/page.tsx` avec les sections présentationnelles + les primitives (fait en un seul fichier, pas de dossier `_home/`).
2. Aligner `components/layout/Header.tsx`, `Footer.tsx`, `ClientLayout.tsx` et les satellites (`AuthButtons`, `MobileMenu`, `SearchModal`, `NotificationsPanel`, squelettes, bandeaux) sur les tokens.
3. Lancer le build, servir, capturer aux 3 largeurs, corriger.
4. Re-vérifier contraste et focus.

### Archivos tocados
`agora/app/page.tsx`, `agora/components/layout/{Header,Footer,ClientLayout}.tsx`, `agora/components/layout/header/{AuthButtons,MobileMenu}.tsx`, `agora/components/{search/SearchModal,notifications/NotificationsPanel,home/LastUpdatedBadge,home/LiveBanner}.tsx`, `agora/components/skeletons/*.tsx`

### Registro de avance
- 2026-12-09 : lot ouvert.
- 2026-12-10 : accueil livré et vérifié. Défauts trouvés à la vérification et corrigés : (a) menu de zone ouvert par défaut (`useState('Pulse')` → `null`) ; (b) titres de débat coupés en pleine ligne (`min-h-[3.5rem]` > 2 lignes en `line-height` → `min-h-[2lh]`) ; (c) image de couverture 403 affichant son texte alternatif sur la carte → repli sur le dégradé ; (d) « 1 articles » → pluriel conditionnel ; (e) initiales du Hall of Fame (« A ») incohérentes avec les pseudos affichés.
- 2026-12-10 (2ᵉ passe) : défauts supplémentaires trouvés en rejouant la vérification, et corrigés : (f) **chiffres inventés** — `12 000+ membres • 3 000+ articles • 850+ débats` dans la sidebar et `+12k` sous cinq fausses initiales, en contradiction avec les **8 / 700 / 1** de l'API → remplacés par du texte et par les vrais contributeurs ; (g) suffixe « + » retiré des comptes exacts et libellés pluralisés (`1 DÉBAT`) ; (h) HoF : podium fabriqué avec `@user1..3` alors que l'API renvoie `topUsers: []` → état vide explicite, pastille de rang au lieu d'un monogramme ; (i) carrousel de débats : coupe de la 4ᵉ carte à l'arête sans affordance → boutons ◀ ▶ (défilement de 368 px, `prefers-reduced-motion` respecté) + barre fine tokenisée + `snap-x` ; (j) cartes de débat en `bg-surface-2` (elles étaient de la même valeur que la section) ; (k) `h2` du HoF aligné sur `leading-[1.1]` de `SectionHeading`.
- 2026-12-10 : suites à prévoir (hors périmètre F2) — routes du footer mortes (`/contact`, `/mentions`, `/privacy`, `/cookies`, `/admin/signalements` = 404, préexistant ; elles produisent 5 `404` de prefetch dès que le footer entre dans le viewport) ; `GET /hall-of-fame` ne renvoie aucun `topUsers` (défaut d'API, pas d'affichage) ; bordure des champs (`--line`, 1.85:1) sous le 3:1 exigé pour les composants d'interface.

---

## F3 — Écran article (`/pulse/[slug]`)

**Objectif** : le second écran le plus lu doit lire et se lire comme l'accueil — corps de texte
typographié, une seule accentuation, zéro valeur en dur.

### Descripción
Le lecteur ouvre un article : il voit le titre, la provenance, la fiabilité, le corps, le verdict et
les commentaires. Aujourd'hui le corps est en gris froid (`#9CA3AF`) avec des liens **jaunes**
(`#FACC15`, une seconde accentuation qui n'existe nulle part ailleurs) et la coquille porte des
couleurs Tailwind (`gray-800`, `bg-gray-900/50`) et des styles en ligne.

### Criterios de aceptación
- Corps de texte sur tokens → vérifié par `grep '#[0-9a-fA-F]\{6\}' app/globals.css` : **0** hors bloc `:root`
- Liens du corps en `--accent`, titres en `--ink`, texte courant en `--ink-muted` → vérifié par Playwright (`getComputedStyle(a).color === rgb(227,198,139)`)
- Aucun débordement horizontal à 1440 / 768 / 380 → vérifié par `scrollWidth == clientWidth`
- Coquille sans couleur Tailwind ni style en ligne → vérifié par `grep` sur `app/pulse/[slug]/page.tsx`
- Zéro `console.log` de debug en production → vérifié par `grep 'console.log'` = **0**

### Pasos
1. (fait) Tokeniser `.prose-agora` + purger les hex résiduels de `globals.css` (scrollbar au survol, `::selection`, override `prefers-color-scheme: light`).
2. Refondre la coquille `app/pulse/[slug]/page.tsx` (en-tête, provenance externe, blocs) sur les primitives.
3. Tokeniser `ThermoVérité` + `VerdictDuPeuple`.
4. Tokeniser la barre d'auteur (`ArticleAuthor`, `CredibilityScore`, `ShareButton`) et `CommentSection`.
5. Vérifier au navigateur aux 3 largeurs, avec une URL d'article réelle.

### Archivos tocados
`agora/app/globals.css`, `agora/app/pulse/[slug]/page.tsx`, `agora/components/article/{ThermoVérité,VerdictDuPeuple}.tsx`, `agora/components/{reputation/CredibilityScore,ui/ArticleAuthor,ui/ShareButton,comments/CommentSection}.tsx`

### Registro de avance
- 2026-12-10 : F3 ouvert. Mesures de départ sur `/pulse/us-secretary-of-state-rubio-…` : corps
  `rgb(156,163,175)` (gris froid hors système), liens `#FACC15` (seconde accentuation), coquille
  `border-gray-800`/`bg-gray-900/50` + 5 hex en ligne, `console.log` de debug dans le rendu serveur.
- 2026-12-10 : étapes 1 et 2 livrées et vérifiées — `globals.css` n'a plus de hex hors `:root`,
  coquille sans couleur en dur (0 hex, 0 `gray-*`, 0 `console.log`), `tsc` + `next build` verts,
  `overflow = 0` à 1440/768/380. Vérifié au navigateur : `h1` en display `rgb(244,239,230)`,
  corps `rgb(179,170,156)` (`--ink-muted`), lien du corps `rgb(227,198,139)` (`--accent`),
  cartes `rgb(20,18,15)` (`--surface-1`), filet de barre d'auteur `rgb(48,43,36)` (`--line`).
  *Fausse alerte corrigée* : le libellé « Thermomètre de Vrité » vu sur une capture d'élément
  réduite est en réalité **correct** dans la source (`ThermoVérite.tsx:74` = « Thermomètre de
  Vérité ») — un accent perdu à la réduction ne se déclare pas comme un défaut de contenu.
- 2026-12-10 : étape 3 livrée — `ThermoVérité` et `VerdictDuPeuple` tokenisés. Vérifié au
  navigateur : jauge `rgb(196,85,63)` (`--pulse`) à 0 %, trois boutons `border-line`,
  `aria-pressed="false"`, icônes `lucide-react`, **0 emoji** dans le bloc.
- 2026-12-10 : **défaut fonctionnel trouvé et corrigé** — le vote « Verdict du peuple » ne pouvait
  pas fonctionner : le front envoyait `{targetId: "802", value: 1}` là où le DTO attend
  `{targetId: 802, voteType: "up"|"down"}` (prouvé par `curl` : **400** avec
  `property value should not exist`, `targetId must be a number`, `voteType must be one of the
  following values: up, down`), et le composant comptait `vote.value` sur des lignes qui portent
  `voteType` — donc « Pour 0 % / Contre 0 % » quoi qu'il arrive. `types/vote.ts` décrit désormais
  la ligne réelle, `votesAPI.vote` envoie le bon contrat (corrigé : **201** puis relecture `GET`
  renvoyant la ligne). Reste **non vérifiable à l'écran** : sur 500 articles interrogés, **aucun**
  n'a de `verdictQuestion` → le bloc ne s'affiche nulle part (même famille que `topUsers` vide).
- 2026-12-10 : étape 4 entamée — `CredibilityScore` (anneau tokenisé, plus de dégradé néon ni
  d'emoji) et `ShareButton` (bouton `secondary`, icône `Share2`, plus d'échelle/glow jaune) ;
  vérifié au navigateur (`bg` surface-2, bordure `--line`, aucune emoji, anneau de focus accent
  `2px solid rgb(227,199,141)`, panneau de partage qui s'ouvre toujours).
- 2026-12-10 : **F3 terminé** — `ArticleAuthor` (ligne d'auteur : favicon + source + date + lien
  « Source », avatars et pastilles sur tokens, plus aucun style en ligne ni hex),
  `CommentSection` / `CommentForm` / `CommentItem` (tabs de tri à icônes `Clock`/`Flame`, état
  vide, pastille de connexion, formulaire, signalement, actions like/masquer/signaler).
  Mesuré à 1440 et 380 px : ligne d'auteur `Al Jazeera · Il y a 1h · Source` **sans emoji**,
  onglets `Récents|Populaires` avec icônes et fond actif `rgb(38,34,28)` (`--surface-3`),
  pastille de connexion `rgb(179,170,156)` (`--ink-muted`), **0 emoji** dans toute la section,
  canaux d'aide et `sr-only` sur les boutons icône. `tsc` = 0, `next build` = vert,
  `eslint` sur les 10 fichiers touchés = **0 problème**.
- 2026-12-10 : dette signalée, non corrigée (hors périmètre visuel) — `CommentItem` porte
  `handleDelete`, `handlePin`, `handleUnpin`, `handleCopyLink`, `handleShare` et les drapeaux
  `canDelete/canPin/canEdit` **jamais rendus** : aucun menu ne les expose, donc supprimer /
  épingler / partager un commentaire est impossible depuis l'interface. `onDeleted`, `onPin`,
  `onUnpin` sont acceptés et jamais appelés. À traiter côté fonctionnel (F4).

---

## F4 — Barres latérales de section

**Objectif** : un seul rail et un seul panneau pour les six déclinaisons, au lieu de six copies
divergentes à dégradés et emoji.

### Descripción
Le lecteur d'une section (Pulse, Savoir, Avis, Place, Forum) voit une colonne à droite : articles
les plus lus, catégories, raccourcis. Chaque section en avait sa copie, avec sa propre teinte
(rouge/bleu/violet/ambre) et des emoji tenant lieu d'icônes — et deux d'entre elles utilisaient des
classes Tailwind **dynamiques** (`hover:bg-${color}-500/10`) que Tailwind ne compile jamais.

### Criterios de aceptación
- Un seul rail (`SidebarRail`) et un seul panneau (`SidebarPanel`) pour les six sections → vérifié par lecture (6 fichiers, 2 primitives)
- Zéro classe de palette Tailwind et zéro emoji dans `components/sidebar/` → vérifié par `grep` = **0 / 0**
- Rail présent à 1440 px (320 px de large, panneaux `--surface-1` bordés `--line`) et absent à 380 px (`display: none`) → vérifié par Playwright sur les 5 sections : `overflow = 0` partout
- `tsc --noEmit` + `next build` verts, `eslint` **0 problème** sur les 8 fichiers du lot

### Pasos
1. (fait) Créer `SidebarRail` + `SidebarPanel`/`SidebarLink`.
2. (fait) Réécrire les six sections sur ces primitives (icônes `lucide-react`, pastilles `bg-zone-*`).
3. (fait) Supprimer `components/layout/Sidebar.tsx` et les 4 widgets orphelins.
4. (fait) Vérifier au navigateur sur les 5 sections + à 380 px.

### Archivos tocados
`agora/components/sidebar/{SidebarRail,SidebarPanel,PulseSidebar,SavoirSidebar,AvisSidebar,PlaceSidebar,ForumSidebar,DefaultSidebar}.tsx`, `agora/components/layout/ClientLayout.tsx`

### Registro de avance
- 2026-12-10 : F4 livré. Vérifié au navigateur sur `/pulse/<article>`, `/savoir`, `/avis`,
  `/place`, `/forum` : rail de 320 px, panneaux `rgb(20,18,15)` bordés `rgb(48,43,36)`, liens
  `rgb(179,170,156)` (`--ink-muted`), icônes présentes, `overflow = 0` ; à 380 px, rail
  `display: none`. `eslint` = 0 problème sur les fichiers du lot.
- 2026-12-10 : supprimés car plus référencés — `components/layout/Sidebar.tsx` et ses quatre
  widgets (`TrendingWidget` 224 lignes dont 11 hex et 23 styles en ligne, `AdWidget`,
  `NewslestterWidget`, `TagsWidget`) : aucun import dans le dépôt.
- 2026-12-10 : constats non corrigés (routage/fonctionnel, profil `code`) — `/savoir/intermediaire`
  et `/savoir/avance` n'ont pas de route ; `DefaultSidebar` est tokenisé mais `getSidebar()`
  retourne `null` en repli, donc aucune page hors pulse/savoir/avis/place/forum n'a de rail
  (décision produit : le brancher ou le supprimer) ; `/contact` et `/mentions` pointent vers des
  routes absentes (même famille que le pied de page).

---

## F5 — Cartes de contenu partagées et panneau de partage

**Objectif** : les trois composants qui portent le plus de couleurs codées en dur et qui sont
rendus sur plusieurs écrans (`SharePanel`, `HallOfFameCard`, `ChaosCard`) passent aux tokens.

### Descripción
`SharePanel` s'ouvre depuis chaque bouton « Partager » ; `HallOfFameCard` remplit `/hall-of-fame` ;
`ChaosCard` remplit `/chaos-board`. À eux trois : 73 + 61 + 72 classes de palette Tailwind, des
emoji tenant lieu d'icônes, des dégradés de marque et des effets (`hover:scale`, `shadow-<couleur>`,
particules `animate-ping`).

### Criterios de aceptación
- Zéro classe de palette et zéro hex dans les trois fichiers → vérifié par `grep` = **0 / 0**
- Aucune emoji dans l'**interface** (celles du texte partagé restent : c'est du contenu envoyé à WhatsApp/X) → vérifié par Playwright : `emojiInCards = false`, `emojiInPanel = false`
- Aucun dégradé hérité → vérifié par Playwright : `background-image = none` sur les cartes
- `SharePanel` est un vrai modal (rôle, Échap) → vérifié par Playwright : `role="dialog"`, `aria-modal="true"`, fermeture à `Escape` = `true`
- `tsc --noEmit` + `next build` verts, `eslint` 0 problème sur les 3 fichiers

### Pasos
1. (fait) `SharePanel` : tuiles neutres (lucide n'a plus d'icônes de marque), champ de lien, rôle de dialogue + fermeture au clavier, `sr-only` sur le champ.
2. (fait) `HallOfFameCard` : rang, trophée en icône colorée par token, badges, statistiques, visuel.
3. (fait) `ChaosCard` : statut, chaleur (trois paliers de zone), barre, bouton de vote, actions.
4. (fait) Vérifier au navigateur (`/hall-of-fame`, panneau ouvert depuis l'article).

### Archivos tocados
`agora/components/ui/SharePanel.tsx`, `agora/components/cards/{HallOfFameCard,ChaosCard}.tsx`

### Registro de avance
- 2026-12-10 : F5 livré et vérifié sur `/hall-of-fame` (5 cartes, `bg` `rgb(20,18,15)`, bordure
  `rgb(48,43,36)`, 9 icônes, 0 emoji, `background-image: none`, `overflow = 0`, 0 erreur console) et
  sur le panneau de partage ouvert depuis l'article (7 tuiles neutres `rgb(179,170,156)` bordées,
  icônes lucide, 0 emoji, `aria-modal="true"`, fermeture par `Escape`).
- 2026-12-10 : `HallOfFameCard` passe en composant client — le repli `onError` de son visuel
  (indispensable : hébergeurs d'images en 403) ne peut pas traverser la frontière serveur/client,
  et `/hall-of-fame` est une page serveur (`next build` l'a signalé).
- 2026-12-10 : `ChaosCard` **non vérifiable à l'écran** — `/chaos-board` filtre
  `d.category === 'chaos-board'` sur les débats de l'API, or **les 16 débats renvoyés n'ont pas de
  `category`** : la liste est vide, la carte n'est jamais montée. Tokenisée, mesurable plus tard
  (défaut de données, pas d'affichage).
- 2026-12-10 : constats non corrigés (profil `code`) — le bouton « Voter pour le chaos » de
  `ChaosCard` **n'a aucun `onClick`** (carte purement présentationnelle, telle qu'elle était) ;
  `h1` de `/chaos-board` encore en emoji (`🌀 Chaos Board`).

---

## F6 — Page `/articles` (explorateur)

**Objectif** : la route de listing la plus fréquentée passe aux tokens, gagne un vrai `h1` et
affiche des textes décodés (les extraits de l'API contiennent des entités HTML).

### Descripción
L'explorateur liste 819 publications avec 4 filtres, une grille de cartes et une pagination.
Il était écrit en `bg-[#0a0a0a]`/`gray-*`/`yellow-400`, n'avait **aucun `h1`** (le titre passait par
`SectionHeading`, qui rend un `h2`), affichait les entités brutes (`d&#39;Apple`) et retombait sur
`未知` (chinois) quand un article n'a ni auteur ni source.

### Criterios de aceptación
- Zéro classe de palette, zéro hex, zéro emoji dans `app/articles/page.tsx` → `grep` = **0 / 0 / 0**
- Un `h1` unique de page, plus grand que les `h2` de section → vérifié par Playwright : `h1 = "Tous les articles"`, `51.84px` à 1440, `32px` à 768 et 380
- Entités HTML décodées → vérifié par Playwright : `anyEntity = false` sur le corps de page, cartes lisant `l'histoire du jeu vidéo`, `d'amour vidéoludique`
- Aucun texte non français en repli → `未知` supprimé (repli `AGORA`)
- Filtres utilisables au clavier (labels liés) → 4 `label[for]` + 4 champs `id`, pastilles de filtre avec `aria-label="Retirer le filtre …"`
- Aucun débordement à 1440/768/380, filtrage fonctionnel → vérifié par Playwright : `overflow = 0`, `selectOption('#filter-zone','pulse')` → URL `?zone=pulse`, pastille présente, 20 cartes
- `tsc` + `next build` verts, `eslint` **0** sur la page et `lib/utils.ts`

### Pasos
1. (fait) En-tête en `h1` (`text-h1`) + surtitre + compteur, action « Afficher tout ».
2. (fait) Barre de filtres tokenisée, labels liés, pastilles de filtres actifs.
3. (fait) États chargement / erreur / vide en icônes `lucide-react`.
4. (fait) Grille de cartes + pagination tokenisées.
5. (fait) `decodeEntities` dans `lib/utils.ts` (décodage nommé + numérique) ; suppression de `getZoneColor`/`getZoneEmoji` (hex + emoji, aucun appelant).

### Archivos tocados
`agora/app/articles/page.tsx`, `agora/lib/utils.ts`

### Registro de avance
- 2026-12-10 : F6 livré et vérifié aux trois largeurs (`overflow = 0`), filtrage de zone fonctionnel
  (URL `?zone=pulse`, pastille « Retirer le filtre Pulse (Actualités) », 20 cartes), `h1` désormais
  présent et plus grand que les titres de section, entités décodées (`anyEntity = false`),
  0 erreur console à 1440 et 768. `tsc` = 0, `next build` vert, `eslint` = **0**.
- 2026-12-10 : corrections de contenu trouvées en écrivant la page — repli `未知` (chinois) remplacé
  par `AGORA` ; entités HTML visibles (`&#39;`) traitées par un décodeur partagé ; `getZoneColor`
  (5 hex en dur) et `getZoneEmoji` (emoji) supprimés de `lib/utils.ts` (aucun appelant).
- 2026-12-10 : à vérifier dans un lot suivant — les cartes de l'accueil utilisent aussi `excerpt` :
  y passer `decodeEntities` si l'entité s'y voit (non observé sur l'accueil au moment de F2).
- 2026-12-10 (correction de la mesure ci-dessus) : « 0 erreur console à 1440 et 768 » avait été
  relevé sans défiler jusqu'au pied de page. Après défilement complet, la console porte les 404 de
  **préchargement** des 5 liens morts du pied de page (`/contact`, `/mentions`, `/privacy`,
  `/cookies`, `/admin/signalements`) — dette connue, vérifiée par les URLs de réponse, pas par le
  nombre d'erreurs. Le critère ne vaut qu'après un défilement.

---

## F7 - Page `/recherche` (formulaire + résultats)

**Objectif** : la page de recherche passe aux tokens et cesse d'afficher des données que l'API
n'envoie pas ; le débordement horizontal qu'elle révèle sur mobile est corrigé à la racine.

### Descripción
La page empilait les défauts de la famille déjà corrigée en F6 : classes `gray-*`, icône en SVG
inline, résultats typés `any[]`, prix affiché brut (`80000`), codes anglais rendus au lecteur
(`job`, `pulse`). Surtout, elle **inventait des chiffres** : elle affichait
« 0 participants / 0 votes » pour les débats alors que `/search` n'envoie ni `participantCount`
ni `votesCount`, et « {score} points » pour les membres alors que le champ s'appelle `reputation`.
Elle débordait aussi de 63 px à 380 px à cause d'un `<input>` (largeur intrinsèque) dans une
colonne flex sans `min-w-0`.

### Criterios de aceptación
- Zéro classe de palette, zéro hex, zéro SVG inline → mesuré sur `app/recherche/page.tsx` : **0 / 0 / 0**
- Un `h1` de page unique (« Que cherches-tu ? ») plus grand que les `h2` de section → Playwright :
  `51.84px` à 1440, `32px` à 768 et 380
- Les 4 sections n'apparaissent que si elles ont des résultats → requête `a` :
  `h2 = [Articles, Débats, Annonces, Membres]` (API : 10 / 10 / 10 / 8)
- Les débats affichent des **chiffres réels** → carte mesurée : « 3 pour · 3 contre · Ouvert »
  (champs API `pourCount` / `contreCount` / `status`) ; l'ancien libellé « 0 participants / 0 votes »
  a disparu (les deux champs n'existent pas dans la réponse)
- Les annonces : catégorie nommée en français et prix formaté → carte mesurée :
  « Emploi · Paris, France · 80 000 € » (une seule devise, `Intl.NumberFormat('fr-FR')`)
- Les membres : le score est celui de l'API → carte mesurée : « 500 points » (`reputation`,
  et non `score`, qui vaut 0 dans la réponse)
- Les zones s'affichent nommées → pastille mesurée : `Pulse` sur `/recherche` **et** `/articles`
  (helper partagé `zoneLabel`)
- Aucune entité HTML visible → `anyEntity = false` sur le corps après recherche
- Aucun débordement à 1440/768/380 → `overflow = 0` aux trois largeurs (63 px à 380 avant le correctif)
- Utilisable au clavier → `label[for="search-input"]` présent, `focus-within` mesuré :
  bordure `rgb(227, 198, 139)` (= `--accent`), recherche déclenchée par `Enter`
- États vide et erreur → requête inconnue : « Aucun résultat » + « Essayez avec d'autres termes »
- `tsc` = 0, `next build` vert, `eslint` = **0** sur les 5 fichiers touchés

### Pasos
1. (fait) En-tête `h1` + surtitre, barre de recherche tokenisée (label lié, `focus-within` accent).
2. (fait) Historique en pastilles (`localStorage`, max 5) + bouton « Effacer ».
3. (fait) Sections conditionnelles Articles / Débats / Annonces / Membres, cartes tokenisées.
4. (fait) Projection `SearchDebat` décrivant ce que `/search` envoie vraiment (mesuré au curl) ;
   `user.reputation` au lieu de `user.score` ; `formatPrice` + libellés de catégories d'annonces.
5. (fait) `zoneLabel` dans `lib/utils.ts` (source unique), appliqué aussi à `/articles`.
6. (fait) `min-w-0` sur la colonne principale de `ClientLayout` — la cause racine du débordement.

### Archivos tocados
`agora/app/recherche/page.tsx`, `agora/lib/utils.ts`, `agora/components/layout/ClientLayout.tsx`,
`agora/components/ui/ArticleAuthor.tsx`, `agora/app/articles/page.tsx`

### Registro de avance
- 2026-12-10 : F7 livré et vérifié aux trois largeurs (`overflow = 0` alors qu'il valait **63 px** à
  380 avant correction). Recherche `a` : 4 sections, 10 articles, 11 cartes de débat, 10 annonces,
  8 membres ; historique écrit et relu depuis `localStorage` (pastille « a » + « Effacer ») ; clic
  sur la pastille relance la recherche ; état vide vérifié ; survol/focus mesurés. `tsc` = 0,
  `next build` vert, `eslint` = **0**.
- 2026-12-10 : trois données inventées retirées — « 0 participants / 0 votes » (champs inexistants),
  `user.score` (vrai champ : `reputation`), prix « 80000 » (désormais `80 000 €` via `Intl`) ; codes
  anglais `job`/`rent`/`sale`/`collaboration` nommés en français, codes de zone nommés par
  `zoneLabel`.
- 2026-12-10 : `ArticleAuthor` lisait `author.score` (« {n} pts » jamais affichable) ; corrigé en
  `author.reputation` — la même famille de bug que ci-dessus, sur une primitive partagée.
- 2026-12-10 : débordement corrigé **à la racine** et non par page : `min-w-0` sur la colonne
  `flex-1` de `ClientLayout` (tout `input` porte une largeur intrinsèque qui interdisait à la
  colonne de descendre sous son `min-content`). Vérifié ensuite sur `/recherche` **et** `/articles`
  à 380 : `overflow = 0`.
- 2026-12-10 : erreurs console après défilement complet = les 5 `404` de préchargement du pied de
  page (dette connue, cf. correction du registro F6), pas cette page.

---

## F8 — Tokenisation complète du front (toutes les pages restantes)

**Objectif** : porter à **zéro** le nombre de classes de palette, de couleurs hex et de SVG inline
dans le front servi, sans inventer de données ni casser les parcours existants.

### Descripción
Il restait 935 classes de palette sur 83 fichiers après F7. Le travail a été réparti en lots
fichiers disjoints : primitives UI et reputation, cartes et composants d'accueil, pages
`forum`/`profil`, pages de section (`pulse`/`place`/`savoir`/`avis`), authentification et composants
`avis`/annonces/éditeur. Cinq sous-agents ont écrit une partie des fichiers puis ont été interrompus
par l'épuisement de leur quota de modèles gratuits : l'état réel a été **mesuré sur le disque**
(comptage palette/hex/SVG/emoji + `tsc` + `eslint`) avant de reprendre la main, pas supposé d'après
leurs comptes rendus.

### Criterios de aceptación
- **0 classe de palette, 0 hex, 0 `<svg>` inline** dans le front servi → script de comptage :
  **0 / 0 / 0** (le seul fichier encore signalé est `AvisChoicesConfig.tsx` pour 8 emoji,
  valeur envoyée à l'API comme libellé de sondage, pas une icône d'interface)
- `tsc --noEmit` = **0 erreur**, `next build` vert
- `eslint` = **0 problème** sur les fichiers UI touchés (les erreurs restantes sont dans
  `hooks/`, `context/`, `lib/` et la copie admin non servie — code de production hors lot)
- 16 routes servies à **200**, `h1` présent sur chacune, couleur `rgb(244, 239, 230)` (`--ink`),
  zéro débordement à 1440 **et** 380, zéro entité HTML visible, zéro emoji rendu → Playwright
- Hall of Fame branché sur l'API : le vrai titre « L'Afrique concentre… » et son lien
  `/pulse/<slug>` sont présents ; les cinq contenus codés en dur (`techmaster`, `MacBook Pro M3`,
  `15420` vues…) ont disparu → Playwright
- Aucune requête vouée au 404 : `/api/articles/:id/difficulty` (mauvais hôte) corrigé vers
  `${NEXT_PUBLIC_API_URL}/articles/:id/difficulty` (**200** mesuré) ; les avis d'annonce, sans
  endpoint dans l'API, affichent un état explicite au lieu d'un formulaire mort
- Code mort supprimé : `config/navigation.ts`, `components/layout/MobileMenu.tsx`,
  `header/{NavItem,ZoneDropdown}.tsx`, `app/forum/[id]/arena.tsx` (aucun import, aucune route,
  données simulées) → 41 classes de palette en moins, `tsc` toujours vert

### Pasos
1. (fait) Primitives `Button`, `Badge`, `Input`, `Avatar`, `Modal`, `Toast`, `ToastContainer`,
   `Tooltip`, `Skeleton`, `EmptyState`, `ErrorState`, `ImageUploader` sur les tokens ;
   `ScoreBadge`/`UserBadges`/`UseBadges` passent des dégradés + emoji aux pastilles + `lucide-react`.
2. (fait) Cartes `ArenaCard`, `ArticleCard`, `ArticleCardLarge`, `AvisCard`, `DebatCard`,
   `TutoCard`, `AnnonceCard` et composants d'accueil, sans dégradé ni ombre néon.
3. (fait) Pages `forum`, `profil`, `pulse`, `place`, `savoir`, `avis`, `dossiers`, `auth`,
   `chaos-board` et `hall-of-fame` : un `h1` par page, sections en `h2`, boutons sur `buttonStyles`.
4. (fait) `HallOfFamePage` réécrite sur `hallOfFameAPI` (projection déclarée dans `lib/api.ts`),
   `topArticles`/`topUsers` réels, état vide explicite, plus de chiffres inventés.
5. (fait) Contrats d'API vérifiés au curl avant correction : `/articles/:id/difficulty` = 200,
   `/annonces/:id/reviews` = 404 (aucun contrôleur) ; `notificationsAPI` lit `status` (table réelle)
   et `isRead` (type déclaré).
6. (fait) Dead code du front retiré ; la copie **non suivie et non servie** `agora/src/**`
   (16 fichiers, ~250 hex, `/admin` = 404 sur le front) est laissée intacte — suppression à décider
   par l'utilisateur, rien ne l'importe.
7. (fait) Vérification Playwright de 16 routes à 1440 et 9 à 380, captures relues.

### Archivos tocados
75 fichiers sous `agora/` (voir `git show --stat` du commit) : `app/**`, `components/**`,
`config/navigation.ts` (supprimé), `lib/api.ts`, plus 5 fichiers supprimés listés ci-dessus.

### Registro de avance
- 2026-12-10 : front à **0 palette / 0 hex / 0 SVG inline**, `tsc` = 0, `next build` vert.
  16 routes à 200, `overflow = 0` aux deux largeurs, `h1` tokenisé partout (ajout sur
  `/auth/login` et `/auth/register`, qui n'en avaient aucun), 0 entité HTML et 0 emoji rendu
  (hors libellés de sondage envoyés à l'API).
- 2026-12-10 : cinq sous-agents interrompus par le quota gratuit → leurs fichiers ont été
  **mesurés puis complétés** à la main ; le compte rendu des agents n'a servi d'aucune preuve.
  Deux erreurs `tsc` laissées par leurs réécritures (`heatLevel` optionnel, `Confrontation`
  appelée avec une prop inexistante) corrigées avant le build.
- 2026-12-10 : `hall-of-fame` était une maquette avec cinq contenus et des compteurs inventés ;
  elle affiche maintenant uniquement les données réelles de `/hall-of-fame` (5 articles, 1 membre),
  et l'état vide est explicite quand l'API ne renvoie rien.
- 2026-12-10 : deux requêtes mortes corrigées/supprimées ; le seul résidu console des parcours
  vérifiés est une image externe `pbs.twimg.com` en 404 (hôte amont, `onError` déjà en place) et
  les 5 liens de pied de page sans route (dette connue depuis F6).
- 2026-12-10 : hors périmètre et non traité — `agora-admin` (app Vite séparée, 480 hex, port 4173),
  `agora/src/**` (copie d'admin non suivie, non servie, ~250 hex), et 10 erreurs `eslint`
  préexistantes dans `hooks/`, `context/`, `lib/` (code de production, à traiter par un lot code).
- 2026-12-10 (correctif visuel) : sur les pages de section courtes (`/savoir`, `/pulse/monde`…),
  la dernière carte de l'aside (« Catégories » sur Pulse) touchait le bloc « Restez informé » du
  pied de page — mesuré `gap = 0` entre le bas de la carte et le haut du footer. Ajout de `pb-12`
  sur le conteneur commun de `ClientLayout` (pas sur un seul rail) : `gap = 48 px` mesuré à 1440
  et 1024 sur `/savoir`, `/pulse/monde`, `/avis/produits`, `/place/emploi`, `overflow = 0`.
- 2026-12-10 : retrait à la demande de l'utilisateur du repère « Défiler » (texte + flèche
  animée) en bas du hero de l'accueil, import `ArrowDown` retiré ; vérifié au navigateur :
  chaîne absente du DOM à 1440 et 380, `h1` et `overflow = 0` inchangés, build vert.
- 2026-12-10 : `/articles` garde sa route et sa pagination mais sa grille n'est plus uniforme —
  tailles dérivées d'un hash stable de l'id (`wide` ≈ 20 %, `tall` ≈ 30 %, normal ≈ 50 %) : cartes
  larges en `md:col-span-2` + image à gauche, images hautes `h-56`, titres/extraits sur 2 ou 3
  lignes. Mesuré : largeurs **384 et 784 px** à 1440, **328 et 672 px** à 768, hauteurs 349/436/456 ;
  `overflow = 0` aux trois largeurs, pagination `?page=2` → « Page 2 / 83 », 0 erreur console,
  tailles identiques après rechargement (pas de décalage d'hydratation). `tsc`/build/`eslint` verts.
- 2026-12-10 : retrait de la **planète 3D** du hero (`<video>` + `planet-3d.mp4` + poster, 0,42 Mo
  libérés) ; le hero reste sur la typographie et les deux CTA, `video = 0` mesuré au navigateur.
- 2026-12-10 : les 5 liens morts du pied de page ont leurs routes : `/contact`, `/mentions`,
  `/privacy`, `/cookies`, `/admin/signalements`, sur une primitive partagée `InfoPage`. Les textes
  sont volontairement factuels (jeton `agora_token` pour les cookies, état réel des signalements)
  et **n'inventent aucune mention légale ni coordonnée** : à remplacer par les textes officiels.
  Mesuré : 5 routes à 200, `h1` présent, `overflow = 0`, **0 requête 404** au chargement (y compris
  sur `/hall-of-fame`, où le préchargement du footer en générait 5). `tsc` = 0, build vert ; il reste
  les erreurs `eslint` de production (`hooks/`, `context/`, `lib/`) à traiter par le profil `code`.
- 2026-12-11 : passe typographie **demandée par l'utilisateur** (dérogation explicite au thème
  verrouillé). `websearch` a échoué (402) : police vérifiée directement via la feuille Google Fonts
  (`Newsreader`, 400/600, bien servie). `h1/h2` en serif éditoriale Newsreader, `h3+` en DM Sans,
  hero garde Quadrillion via `h1.font-display` ; `.reading-copy` = 65 ch / interlignage 1,75 /
  `text-wrap: pretty`, `.prose-agora` = 68 ch / 1,85 / hyphens / Newsreader ; intro du hero coupée
  en deux paragraphes. Mesuré au navigateur : hero `quadrillion` 86,4 px, `h1` de page `Newsreader`,
  `h3` `DM Sans`, interlignages 31,5 et 24,5 px, prose `max-width` 544 px, `overflow = 0` à
  1440/768/380, captures relues. `tsc` = 0, build vert, 10 erreurs `eslint` de production inchangées.
- 2026-12-11 (correction lecture, demandée par l'utilisateur — capture « les paragraphes et la
  disposition ») : le corps d'article était **écrasé par les styles inline des contenus importés**
  (`<p style="line-height:1.7;margin-bottom:1em">`, `<figcaption style="font-size:.85em;color:#666">`)
  — d'où des paragraphes collés et une légende grise illisible. `RichTextRenderer` retire désormais
  l'attribut `style` (transformation de chaîne identique serveur/client) et le design system redevient
  seul maître du texte. Mesure et rythme refaits : `.prose-agora` = **19 px / interlignage 1,72,
  pleine largeur de la colonne** (aucun cap de mesure : le texte occupe les **832-864 px** utiles),
  écart de paragraphe **1,3 em (24,7 px)**, légende de figure en 13 px avec filet. Les colonnes
  restent en `max-w-4xl` (plus de `44rem`) : le chapeau passe à 20 px en `ink`, le `h1` d'un contenu
  importé est ramené à l'échelle d'un `h2` (il répétait le titre) et le Thermomètre de vérité passe
  **après** le corps au lieu de couper la lecture. Fiches du pied de page en 16 px. Vérifié :
  `tsc` = 0, build vert, `eslint` = 0 sur les fichiers touchés, 5 pages mesurées au navigateur
  (`overflow = 0` à 1440 et 380, 0 erreur console), captures relues.
- 2026-12-11 (aération du texte, demandée par l'utilisateur — « tout est concentré dans un
  paragraphe ») : la cause n'était pas la feuille mais **la donnée importée**. Sur 30 articles
  mesurés à l'API, **12 arrivent en un seul `<p>`** (jusqu'à **7 862 caractères / 69 phrases** d'un
  bloc). `RichTextRenderer` scinde désormais les paragraphes dépassant **420 caractères** aux fins de
  phrase (jamais avant 200 caractères, jamais à l'intérieur d'une balise en ligne : pile d'éléments
  ouverts). Mesuré après coup, article allemand : **1 paragraphe → 29**, max **5 lignes** (moyenne
  3,4) ; sur les 10 articles par zone, 12 scindés, **0 balise déséquilibrée**, plus long paragraphe
  808 caractères (une phrase unique de 808, laissée intacte). Au passage, le **titre dupliqué** en
  tête de contenu (le `h2` répétant le titre de page, visible sur `/savoir/...`) est retiré via
  `pageTitle` : `dupTitle = 0` sur les 4 gabarits d'article. Vérifié : `tsc` = 0, build vert,
  `eslint` = 0, 5 pages au navigateur (`overflow = 0` à 1440 et 380, 0 erreur console), captures relues.
- 2026-12-10 (navigation) : le bouton « Explorer » du hero de l'accueil pointe désormais vers
  `/articles` (il allait vers `/pulse`) ; le header gagne une entrée **Explorer** en premier, avec
  point d'accent quand la route est active et un sous-menu des 4 catégories
  (`/articles?category=…`), visible aussi dans le menu mobile. Rôles `menu`/`menuitem` ajoutés au
  sous-menu pour coller à `aria-haspopup="menu"`. Vérifié : bouton → `/articles`, 6 entrées de
  navigation, 4 liens de sous-menu à 1440 et 1024, `overflow = 0`, menu mobile présent.
- 2026-12-10 (correctif lié) : cliquer une catégorie du sous-menu depuis `/articles` changeait
  l'URL mais **pas les filtres** — la page était déjà montée, donc l'effet d'initialisation ne
  rejouait pas. Ajout d'une resynchronisation pilotée par une signature canonique des paramètres
  (`page|zone|category|sourceName`), avec une réf pour ne pas refetch après un changement local.
  Mesuré : `?category=TUTORIELS` → select à `TUTORIELS` et pastille « Retirer le filtre Tutoriels ».
  `tsc`/build/`eslint` verts sur les 3 fichiers.
- 2026-12-10 (hero) : planète 3D en rotation sur son axe à droite du titre « L'info qui pulse
  vraiment. ». Générée en Blender 5.3 headless (sphère UV + matériau procédural bruit/océans/terres,
  lumière laiton, rotation linéaire 0→2π sur 36 images à 12 fps), encodée en MP4 H.264
  (`ffprobe` : 480×480, 36 images, 3,00 s, 233 Ko) avec poster. Intégrée en `<video autoplay muted
  loop playsInline poster>` avec `mix-blend-screen` pour fondre le fond noir dans le hero, cachée
  sous `lg` et en `prefers-reduced-motion`. Vérifié : lecture effective (`currentTime` avance,
  boucle à 3 s) à 1440 et 1024, absence à 380, `overflow = 0`, 0 erreur console.
- 2026-12-11 (audit média, demandé par l'utilisateur — « analyser l'extraction d'informations et
  auditer l'extraction des médias ») : audit du pipeline `agora-api/src/modules/crawler` contre le
  corpus réel (2029 articles) et le rendu. **Ce qui est extrait** : 1 227 images (0,62/article),
  0 `<iframe>`, 0 `<table>`, 3 articles vidéo, 3 `.gif` ; 809 articles (41 %) sous 800 caractères,
  dont 5 sources à 100 % (France 24 78, 01net 63, Slate 31, Jeuxvideo 55, Ouest France 28) où seul
  le chapô du flux est stocké. **Pourquoi les images manquent** (mesuré page par page) : `src`
  relatif ou protocol-relative rejeté par `startsWith('http')` (Al Jazeera : 9/9 relatives) ;
  `<picture>` jamais traversé et `srcset` jamais lu (Clubic : 13 des 23 images dans un `<picture>`) ;
  `src` vide avec l'URL réelle en JS (DW : 19 sur 20) ; `alt` perdu dans la branche `figure`
  (972 images sur 1 227 sans alt). **Deux chemins d'ingestion incompatibles** : `processNode`
  (cheerio) aplatit le texte — gras, italique et liens internes aux paragraphes perdus sur 94 % des
  articles — tandis que `textToHTML` **renvoie le HTML du flux tel quel** dès qu'il commence par `<` :
  1 926 articles sur 2 029 portent donc les `style=` de l'éditeur, rendus en
  `dangerouslySetInnerHTML` sans sanitizer (407 `onerror` présents, tous émis par notre crawler —
  aucune injection constatée, la surface reste ouverte). **Métadonnées** : `publishedAt = new Date()`
  et `authorId = null`, donc un article importé affiche la date de l'import et la signature AGORA.
  **Médias distants** : jamais re-hébergés — une vidéo Korben est bloquée par CORP
  (`ERR_BLOCKED_BY_RESPONSE.NotSameOrigin`), une autre a un `src` relatif (`MEDIA_ERR_SRC_NOT_SUPPORTED`),
  4 couvertures `pbs.twimg.com` en 404. **Rendus corrigés dans ce lot** (design) : cadre 16:9 posé
  sur `video`/`iframe` (le retrait des styles inline laissait un bandeau 864×150 → mesuré 864×486),
  `figure` en `fit-content` et image en `width:auto` (plus d'agrandissement 664→832 : 666 px mesurés
  à 1440, 308 à 380, légende à la largeur exacte de l'image). Vérifié : `tsc` = 0, build vert,
  7 cas média au navigateur à 1440 et 380 (`overflow = 0`, 0 erreur console), captures relues.
  **Hors périmètre design → profil `code`** : résolution des `src` relatifs et protocol-relative,
  traversée `<picture>`/`srcset`, `alt` dans la branche figure, garde de longueur minimale (le score
  d'admission est à 5/100 et une couverture distante en rapporte 20, d'où des chapôs de 161
  caractères acceptés), `pubDate` et auteur, sanitizer (DOMPurify) sur le HTML de flux, re-hébergement
  des médias.
- 2026-12-11 (pipeline média, côté `agora-api` — correctifs de l'audit ci-dessus) :
  - **Images** : `absoluteUrl` résout relatif et protocol-relative (`startsWith('http')` rejetait
    9/9 images d'Al Jazeera), `pickImageUrl` traverse `<picture> > source` et lit `srcset`
    (`bestFromSrcset` retient la plus grande largeur), avec repli sur `data-src`, `data-original`,
    `data-lazy-src` (Clubic sans `src` direct, DW `src` vide). `resolveMediaSources` applique la
    résolution à `img/src`, `srcset`, `video/src` et `poster` juste avant insertion.
  - **Texte** : `inlineContent` conserve gras, italique et liens internes au lieu d'aplatir le
    paragraphe ; `figure` reprend l'`alt` de son `<img>` et la légende en `<figcaption>` sans style.
  - **Assainissement** : `insertArticle` appelle enfin `ContentValidatorService.validate()`
    (injecté depuis l'origine, jamais invoqué) — `style`, `onerror` et gestionnaires disparaissent,
    `img`/`figure`/`figcaption`/`video`/`iframe` restent ; ordre résolution **puis** sanitize pour
    que `&` soit ré-échappé en `&amp;`.
  - **Date** : `parseFeedDate` (`isoDate`/`pubDate`/`published`/`updated`, `publishedAt` NewsAPI,
    `created_utc` Reddit) ; `< 1990` rejeté, futur borné. Un article de la veille n'affiche plus
    l'heure de l'import.
  - **Plancher** : `MIN_ARTICLE_WORDS = 120` — plus d'insertion d'un chapitre tronqué (809 articles
    sous 800 caractères en base) ; ne concerne que les nouveaux crawls.
  - Mesures : 26 assertions sur les helpers (relatif, protocol-relative, entités, `data:`/`javascript:`
    rejetés, `srcset` 1600w et 2x, `<picture>`, `figure`, sanitizer, `strong`/`em`/liens, dates) tout
    vert ; extraction rejouée en direct Al Jazeera 3 images, Clubic 2, Numerama 6, **0 `src` relatif
    restant, 0 `onerror`, 0 `style=`** ; `tsc` propre, `nest build` vert, API/front/admin = 200.
    Commit `15ec51c` poussé.
  - **Reste hors périmètre** : auteur du flux (aucune colonne — `authorId` référence `users` ; la
    signature affiche déjà `sourceName` pour les articles externes), re-hébergement des médias
    distants (une vidéo Korben reste bloquée par CORP), 10 erreurs `eslint` de production.
- 2026-12-11 (vignettes de page, mesurées sur la page livrée) : la vérification du correctif média au
  navigateur a montré son revers — le conteneur de contenu attrapait aussi les blocs promotionnels
  placés entre deux paragraphes. Sur l'article Numerama servi à 1440 : 6 images affichées dont
  **favicon 16×16, bandeau « CARREFOUR logo White », bandeau « …BOX_PARTENAIRE_1325x492 », encart
  « premium » 248×416 et logo PWA 2×2** (image cassée, `naturalWidth = 0`). Mesuré sur les 71 images
  des articles récents : **32 d'entre elles** venaient de ces quatre blocs répétés.
  Correctif : `JUNK_IMAGE_URL_PATTERNS` (`.ico`, `favicon`, `partenaire|sponsor|publicit|advert`,
  jeton `pwa`, dossier `/images/premium/`) et `JUNK_IMAGE_ALT_PATTERNS` (alt contenant `logo`,
  appliqué seulement aux images sans légende, pour ne pas retirer un logo documenté), via
  `isJunkImage` dans les deux chemins d'extraction. Mesuré après coup sur 4 articles Numerama
  rescrapés (cache Redis purgé) : **8 images conservées, toutes légitimes, 0 vignette**. `tsc`
  propre, `eslint` inchangé, API/front/admin = 200. Commit `8b0fa5e` poussé.
  **Les articles déjà en base gardent leur contenu d'origine** (aucune réécriture de masse) : seuls
  les nouveaux crawls sont filtrés.
- 2026-12-11 (nettoyage de la base + motifs resserrés, à la demande) : le contenu **existant** a été
  nettoyé du même coup — revue bloc par bloc avant écriture (8 formes distinctes, toutes des blocs
  promo réels), puis `UPDATE` transactionnel de **54 articles / 226 blocs retirés** (108 paragraphes
  d'installation PWA Numerama, 54 encarts premium, 54 logos PWA, 5 bandeaux Carrefour), images
  133 → 15 sur ces pages ; **0 article suspect** (texte < 200 car. ou amputé de moitié). Filet de
  sécurité : table de sauvegarde `articles_content_backup_20261211` (54 lignes) remplie dans la même
  transaction — restauration possible par simple `UPDATE … FROM`. Vérification après coup : article
  #2434 avec 1 vraie image, 0 mention « écran d'accueil » ; les 36 « restes » du motif de contrôle
  sont des mentions légitimes du mot « partenaire » dans le texte des articles.
  Le filtre du crawler a été **resserré** dans la foulée : le motif « publicit » à plat retirait à
  tort une vraie image BFM TV (`Nouvelle-publicite-Intermarche-…jpg`, ligne #1887, mesuré). Les
  motifs d'URL ne visent plus que des **segments de dossier** (`ads/`, `pub/`, `sponsor/`,
  `partenaires/`, `premium/`, `banners/`) ou le jeton `pwa` ; les mots ambigus ne sont plus jugés que
  sur l'`alt`, sans légende uniquement. 7 cas réels → 7/7 conformes via `isJunkImage`. `tsc` propre,
  `nest build` → `dist\main.js`, API/front/admin = 200. Commits `e186743` poussé.
- 2026-12-11 (audit fonctionnel + correctifs P0/P1, mesurés au navigateur) : audit Playwright des 65
  routes puis des flux réels — **4 fonctionnalités mortes trouvées et corrigées** :
  1. **JWT (bloquant, 46b8fa3)** : JwtModule.register() statique s'évaluait à l'import, avant le
     chargement du .env par ConfigModule → tokens signés avec le fallback, validés avec le secret
     .env → **401 sur tout endpoint protégé**. Fix egisterAsync ; mesuré : POST /comments 401 → 201.
  2. **Recherche (325ad3)** : like() sensible à la casse → « star wars » = 0 résultat. Fix
     ilike() (16 colonnes) ; mesuré : 10 articles, majuscules comprises.
  3. **Votes (93b1fed)** : boutons « Voter POUR/CONTRE » sans onClick → extraits en composant
     client VoteArena (POST /votes, resync autoritaire sur GET /votes/target — le champ
     dénormalisé debates.pourCount est obsolète, mesuré 0 affiché pour 1 vote réel) ; mesuré :
     POUR 1 → 2 au clic, persistant.
  4. **Admin (297ee2)** : etch('http://localhost:3001') codé en dur + mauvaise clé de token
     (ccess_token au lieu d'ccessToken → localStorage « undefined »). Fix VITE_API_URL.
  Purgé aussi gora/src tout entier (16 fichiers, 3 279 lignes : admin fantôme + orphelins —
  2268db5, tsc + next build verts sans).
  **Newsletter réelle (ef61a44)** : POST /newsletter (module, whitelist stricte, idempotent,
  email de confirmation SMTP non bloquant) + Footer en machine d'états. Mesuré : 201 → « Inscription
  enregistrée », doublon explicite, lignes en base.
  Données de test supprimées après vérification (8 comptes audit, 1 commentaire, 2 votes, 2 abonnés).
  **Reste pour la mise en ligne** (plan gratuit validé) : choix de l'hébergeur API (Oracle free /
  HF Spaces / Render free + cold starts), crawler paresseux (CRAWLER_ENABLED), rate limiting
  /auth, .env.example, dump → Postgres distant, recette Playwright re-ciblée sur la prod.

- 2026-12-12 (corrections du balayage fonctionnel, mesurées au navigateur) : classification des ~45
  routes -> 13 fonctionnelles, 7 vides-honnêtes, **5 décoratives sur une cause structurelle**.
  1. **Taxonomie (60ee45e)** : la table debates n'avait ni category ni zone — les 4
     sous-pages forum filtraient sur une colonne inexistante -> vides pour toujours, malgré 16
     débats réels. Migration  005_debate_category (enum + colonne + peuplement : #1-6 -> arenes,
     #7-16 -> chaos-board) ; indAllDebates joint désormais l'auteur réel (les pages fabriquaient
     un pseudo \user\\). \drizzle-kit generate\ écarté (snapshots historiques désynchronisés
     — il recréait messages/badges/tags existants) : snapshot 0005 reconstruit manuellement.
  2. **Pages factices (\ 7d4feb\)** : \/chaos-board\ — Math.random supprimé (heatLevel dérivé des
     votes réels : 50/50 = 100 % de chaos), 3 CTA -> liens réels, 6 filtres -> liens serveur
     \?heat=…\ (mesuré : glacial -> 10 sujets, extrême -> 0 + état vide) ; \/forum/arenes\ —
     pourPercent/votesCount/isActive/endTime dérivés des colonnes réelles (mesuré : 6 arènes,
     36 votes — exact) ; ChaosCard : lien détails 404 -> /forum/[id], bouton décoratif -> lien
     vers l'arène de vote réelle.
  3. **Prerender statique découvert au passage** : toutes les listes (forum, avis, place) étaient
     prerender au build — données gelées jusqu'au prochain build (l'état vide de /forum/chaos-board
     en était un artefact). \evalidate = 0\ sur les 6 routes forum (passées en ƒ dynamique) ;
     **même défaut latent sur avis ×5 et place ×5 — non traité, hors périmètre de ce lot**.
  Données de test : aucune créée (vérifications en lecture). Reste : place/avis revalidate,
  couverture des pseudo-fallbacks de la home, OG image morte de l'article #3010 (donnée).

- 2026-12-12 (remontée utilisateur : « je suis connecté, on me dit d'aller me connecter ») : le CTA
  « Proposer un sujet chaotique » renvoyait tout le monde vers /auth/register — la création de
  proposition n'existait nulle part. Corrigé (\23cdfdc\) : POST /forum/debates accepte \category\
  (IsIn sur l'enum) ; nouveau composant client \ProposeChaosForm\ — invité -> /auth/login,
  connecté -> formulaire inline (titre + description), POST, message de succès, \outer.refresh()\.
  Deux pièges Next mis au jour à cette occasion, tous deux mesurés : **Data Cache** (sans
  \cache: 'no-store'\ dans fetchAPI, router.refresh() renvoyait des listes périmées — jamais
  visible en 12 s) et **tempête de prefetch RSC** (6 chips = 6 variantes de la même page :
  \prefetch={false}\ sur les chips ; refresh visible en 0,5 s, reproductible ×2). Données de test
  supprimées (9 comptes, 9 débats) — restent arenes=6, chaos-board=10.

- 2026-12-12 (audit complet du projet — lot sécurité + SEO appliqué, \d138382\ + \a0dd50\) :
  **Sécurité** : 4 routes admin **ouvertes** fermées (preuves curl sans token : stats/signalements 200
  publics, DELETE debates exécuté sans auth -> 401 après) ; ThrottlerGuard enfin appliqué en
  APP_GUARD (mesuré : 99×200 puis 21×429 sur une rafale de 120 — avant : aucune limite) ;
  ytdlp passe d'exec interpolé (injection possible depuis une URL crawlée) à execFile.
  **SEO** : robots.txt + sitemap.xml créés (514 URLs mesurées : 14 statiques + 500 articles) ;
  les 10 listes avis/place sortent du prerender gelé (revalidate=0, manifest vérifié — plus aucune
  route statique). **Purge** : lib/auth.ts (login cassélatent) + 3 hooks sans import.
  **Restes de l'audit, non traités** : 181 vulnérabilités npm (7 critiques — npm audit fix à jouer
  avec tests, mjml/mailer/puppeteer majoritaires), 3 suites Jest rouges (pg ESM sans transform :
  10/12 tests ne tournent pas), 882 erreurs eslint API (crawler 311 en tête), index manquants
  (votes.target, debates.category), Login.tsx admin à brancher sur services/api.
  Comptes de test d'escalade supprimés (9). Scripts d'audit : \Temp\\opencode\\audit\\\.

- 2026-12-12 (remontée utilisateur : « les données ne sont pas catégorisées, je ne vois presque rien
  dans les autres routes ») : **cause double, corrigée (\86eef55\ + \e2e50f2\)** —
  (1) les 12 sous-routes (pulse/savoir/avis ×4) filtraient \.zone === 'tech'\ etc. : la zone est un
  enum (pulse/savoir/avis/forum/place), la comparaison ne pouvait jamais matcher ;
  (2) la colonne \category\ des articles ne contenait que ACTUALITES/AVIS (catégories macro du
  crawler). Corrigé : migration de données (2 758 articles classés par source + mots-clés du titre ;
  'top' = les 20 savoir les plus consultés — mesuré : pulse monde 1419 / tech 150 / economie 80 /
  culture 59, savoir technique 856 / top 20 / guides 8 / debutant 2, avis culture 161),
  \ZoneMapperService.classifyFine\ pour les nouveaux crawls, sous-routes en fetch
  \{ zone, category }\ + filtre \.category\, annonces traduites vers l'enum (vente→sale,
  immobilier→rent, emploi→job).
  **Bug latent révélé par les données** : ArticleCard/ArticleCardLarge utilisaient useState sans
  'use client' — jamais crashés car les filtres cassés rendaient 0 carte ; avec 150 articles,
  \useState is not a function\ + body vide HTTP 200. Directive ajoutée.
  Mesure finale : **16/16 sous-routes avec données** (32/29/25/13/29/11/13/9/7/6/5/8 éléments).
  Place/avis sous-routes : valeurs d'enum documentées dans les pages.

- 2026-12-12 (restes d'audit traités) : **tests, sécurité deps, base assainie** —
  - **Jest** `485a4ec` : 4/4 suites, 21 tests verts (avant : 1/4, 10 échecs). Causes
    réelles : `uuid@13` ESM-only (Jest ne `require()` pas l'ESM) → remplacé par
    `crypto.randomUUID()` (2 jetons) ; `await import('bcryptjs').hashSync` (sous
    `.default` dans un namespace) ; les 2 mocks de `db` ne prenaient pas effet
    (`Object.assign` + réaffectation d'un littéral jamais lu ; `jest.doMock` placé
    après l'import statique → vrai Postgres interrogé).
  - **npm audit** `89e5754` : api 125→78 (critiques 4→0), front 34→0 (dont **next
    16.1.6→16.5.1**, même majeure), admin 27→0. `sanitize-html` repinné 2.17.1
    (le bump auto tirait htmlparser2@12 ESM et cassait le chargement des tests).
    Après upgrade Next : rebuild, 16/16 sous-routes catégorisées toujours servies,
    pilotage Playwright 0 erreur console.
  - **Base** : index ajoutés `votes(target_type,target_id)`,
    `votes(user_id,target_type,target_id)`, `debates(category)`,
    `debates(status,category)` ; table `articles_content_backup_20261211`
    supprimée après vérification (54/54 ids existants, 0 contenu vide) et dump SQL
    conservé dans `%TEMP%/opencode`.
  - **ESLint api** `d273564` : 132 erreurs prettier purgées (13 fichiers, reflow
    seul). Restent **770 erreurs** dominées par `no-unsafe-*` (785 occurrences)
    sur le JSON scrapé non typé — chantier de typage à planifier, **non masqué**
    (pas de passage en warn, pas de `any` ajouté) : `crawler.service` 270,
    `articles.service` 50, `upload.service` 40, `ytdlp.service` 31.
- 2026-12-13 : balayage des 22 routes (`w9b-decor.cjs`) apres rebuild : **0 element decoratif**
  (un lien sans `href`, un bouton sans `onClick`, un onglet sans panneau, un `aria-expanded` figé).
  Deux avaient ete trouves puis corriges : le widget digest de l'accueil (`DigestForm`, POST reel,
  mesure 201) et les fleches « Debats precedents » (bornage `scrollLeft/scrollWidth`, prev
  desactive au depart, next scrolle 240 px = max).
- 2026-12-13 : **429 = pages vides** — le `ThrottlerModule` plafonnait a 100 req/min/IP et le SSR
  le franchissait (`revalidate: 0` recompte a chaque requete). Plafond global porte a 600/min,
  limites locales conservees sur `POST /auth/login` (10/min) et `POST /auth/register` (5/min).
- 2026-12-13 : trois pages de zone filtraient une **categorie macro heritee** (`ACTUALITES`,
  `AVIS`, `TUTORIELS`) absente de la taxonomie fine -> filtrage par zone seule + `limit: 24` ;
  les 11 pages de section appelaient sans `limit` (10 elements sur 899 pour `/savoir/technique`)
  -> `limit: 24`. Mesure apres rebuild : `/pulse/monde` 29, `/savoir/technique` 26,
  `/avis/culture` 24, `/savoir/top` 22 cartes rendues.
- 2026-12-13 : **donnee inventee supprimee** — `/avis/{confrontations,culture,produits,services}`
  passaient `rating={4}` en dur : chaque carte affichait 4 etoiles quel que soit l'article.
  Remplace par `article.rating`. `/avis/confrontations` reste vide (0 article en base sur 195 avis,
  1 seul titre de forme confrontation) : etat vide honnete + lien vers `/forum` au lieu d'un cul-de-sac.
- 2026-12-13 : 133 articles residuels reclasses via le **meme** `classifyFine()` que le crawler
  (plus aucune categorie macro en base). `TutoCard` n'affiche plus une piste de progression vide
  a 0 %. `CommentSection` : `/login` (404) -> `/auth/login`.
- 2026-12-13 : dette mesuree, non traitee — `eslint app` = 4 erreurs preexistantes
  (`react-hooks/set-state-in-effect` sur `/articles`, `/auth/register`, `/recherche`,
  `react-hooks/immutability` sur `/articles`) ; `tsc` = 0, `next build` = 0.

- 2026-12-13 : audit du parcours utilisateur (probe reelle sur l'API) - 6 routes cassees ou
  ouvertes. `GET /notifications` sans query = 500 (`parseInt(undefined)` -> NaN) et lecture des
  notifications d'autrui via `?userId=` sans garde ; `PUT`/`DELETE /users/:id` sans aucun garde
  (un appel anonyme changeait l'e-mail de n'importe quel compte) ; `POST /collections` prenait
  `userId` dans le body et plantait sans `articleIds` ; `VerdictVoteDto`, `DifficultyVoteDto`,
  `EmotionalReactionDto` sans decorateur -> `ValidationPipe` (`whitelist` +
  `forbidNonWhitelisted`) rejetait toutes leurs proprietes, donc les 3 votes etaient impossibles.
  Corrige au commit `96b27f9` : identite toujours issue du JWT, `collections` filtre sur
  `user_id`, DTO annotes. Mesure apres relance : votes 201/200, difficulte 201, reaction
  emotionnelle 201, debat 201 + argument 201, collection 201/200/200, annonce 201,
  notifications 401 sans token puis 200, `PUT /users/1` par un tiers 403, suppression par un
  lambda 403. Verdict reste 400 "pas de question de verdict" : les 3052 articles n'en portent
  aucune (etat reel de la base, pas un bug).
- 2026-12-13 : filtres et images (commit 4ec9c11). /articles lit page et filtres dans l'URL
  (source de verite), les categories proposees sont les valeurs reellement servies, la pagination
  revient en haut de liste. 221 couvertures relatives venues d'un og:image de site source
  passent a NULL (404 par carte) ; le crawler resout desormais un og:image relatif contre l'URL
  de page. VerdictDuPeuple a 0 vote n'invente plus de barre « 100 % ». Mesure Playwright sur
  11 pages et 3 fiches : 0 erreur console, 0 image cassee, debordement 0 ; zone=avis -> 21 liens
  /avis/ et total 196 ; ?page=2 -> scrollY 0 ; ?zone=avis&category=culture applique aux
  deux selecteurs.
- 2026-12-13 : erreur d'hydratation React #418 corrigee (commit d3678c8). AuthProvider
  initialisait son etat avec la session de localStorage : le HTML serveur (anonyme) et le premier
  rendu client (connecte) divergeaient, donc React jetait le HTML a chaque rechargement d'un
  utilisateur connecte. L'etat part de 
ull et la session est relue dans un effet. Mesure :
  6 rechargements complets avec jeton -> 0 erreur console.
- 2026-12-13 : dette ESLint du front a zero (commit 00983eb) : 17 erreurs -> 0 sur
  pp components lib context hooks, sans desactivation de regle ni ny ajoute. Les appels de
  chargement partent d'une microtache (set-state-in-effect), window.location.assign remplace
  l'affectation de href (immutability), l'apostrophe du formulaire chaos passe en expression
  JSX, LiveBanner perd un etat qui recopiait une prop, SearchModal remet requete et resultats
  a zero a la fermeture (plus de faux « Aucun resultat » a la reouverture), getLogs est type
  (AdminLog, AdminLogPage) et les charges utiles Socket.io aussi. Verifie en direct :
  /forum/27 (POUR 1 / CONTRE 0, vote anonyme -> /auth/login), formulaire de proposition en
  admin, recherche ouverte puis reouverte.
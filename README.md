# react-cherry-markdown

Composant React pour [cherry-markdown](https://github.com/Tencent/cherry-markdown).

## Stack

- **pnpm** (gestionnaire de paquets)
- **Vite 5** (serveur de démo et build de la librairie en ESM)
- **React 18** (référence) et **React 19** (seconde passe de tests)
- **Biome** (lint + format)
- **cherry-markdown 0.11.x**

## Installation

```bash
pnpm add @tuanjs/react-cherry-markdown react react-dom
```

La feuille de style de cherry-markdown est extraite au build et doit être importée une fois :

```ts
import "@tuanjs/react-cherry-markdown/style.css";
```

## Utilisation

```tsx
import { useRef, useState } from "react";
import { CherryEditor, type CherryEditorType } from "@tuanjs/react-cherry-markdown";

export default function Editeur() {
  const [markdown, setMarkdown] = useState("## Bonjour");
  const ref = useRef<CherryEditorType | undefined>(undefined);

  return (
    <CherryEditor
      ref={ref}
      value={markdown}
      onChange={setMarkdown}
      editor={{ height: "560px" }}
    />
  );
}
```

### Props

| Prop | Type | Rôle |
| --- | --- | --- |
| `value` | `string` | Contenu Markdown contrôlé ; poussé dans l'éditeur à chaque changement |
| `onChange` | `(markdown: string) => void` | Appelé à chaque modification |
| `onReady` | `(cherry: Cherry) => void` | Appelé **de façon asynchrone** quand l'éditeur est créé (voir ci-dessous) |
| `id` | `string` | Identifiant du noeud de montage (généré si absent) |
| `className`, `style` | | Appliqués au conteneur |
| autres | `CherryOptions` | `engine`, `toolbars`, `externals`, `locale`… |

Les options de configuration sont lues **au montage**. Pour changer de configuration
en cours de route, remonter le composant avec une autre `key`.

La ref expose l'instance cherry-markdown : `getValue()`, `setValue(md)`,
`insert(md)`, `destroy()`, `on(event, cb)`…

### Montage asynchrone : `ref` et `onReady`

Le moteur `cherry-markdown` est importé **paresseusement**, dans un effet : c'est
ce qui permet au composant d'être importé et rendu en SSR (le moteur lit `window`
dès son évaluation). Conséquences directes pour les consommateurs :

- au premier rendu, `ref.current` vaut `undefined` : l'instance n'existe pas
  encore et le DOM de cherry (`.cherry`) n'est pas monté ;
- `onReady` n'est **pas** appelé pendant le montage, mais dès que l'import est
  résolu et l'instance créée — une seule fois, y compris sous `StrictMode` ;
- appeler une méthode de la ref dans le même tick que le montage (par exemple
  dans un `useEffect` de composant parent qui s'exécute au montage, ou juste
  après `createRoot().render()`) échoue : `ref.current` est encore `undefined` ;
- le contenu initial n'est pas concerné : `value` est transmis au constructeur,
  l'éditeur s'ouvre donc déjà rempli sans passer par la ref.

Passez par `onReady` pour tout ce qui doit attendre l'instance, et vérifiez
`ref.current` dans les gestionnaires d'événements :

```tsx
const ref = useRef<CherryEditorType | undefined>(undefined);

<CherryEditor
  ref={ref}
  value={markdown}
  onReady={(cherry) => cherry.on("focus", () => console.log("éditeur prêt"))}
/>;

// plus tard, hors du montage :
ref.current?.insert("texte");
```

### Tableaux et formules

Les rendus optionnels (graphiques, mathématiques) passent par `externals` :

```tsx
import * as echarts from "echarts";
import MathJax from "mathjax/es5/tex-svg";

<CherryEditor
  externals={{ echarts, MathJax }}
  engine={{ syntax: { table: { enableChart: true } } }}
  value={markdown}
/>
```

Ces paquets restent à la charge de l'application hôte.

## Développement

```bash
pnpm install
pnpm dev            # démo sur http://127.0.0.1:5173
pnpm lint           # biome check (src, e2e, scripts, configs)
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest (jsdom : montage, value/onChange, StrictMode, id, deux instances)
pnpm test:coverage  # idem + couverture, seuils bloquants à 100 %
pnpm test:react19   # la même suite unitaire, résolue sur React 19
pnpm test:e2e       # Playwright : 6 projets (Chromium, Firefox, WebKit × React 18 et 19)
                    # un seul : pnpm exec playwright test --project=webkit-react19
pnpm test:ssr       # build SSR Vite + rendu Node (renderToString)
pnpm test:package   # pnpm pack + installation réelle dans un projet React 18 vierge
pnpm build          # lint + dist/index.js + dist/style.css + déclarations
```

### Ce que les tests couvrent

**Unitaires (jsdom, 100 % des branches)**

- montage, `value` → éditeur, éditeur → `onChange`, ref, `onReady` ;
- `ref` et `onReady` indisponibles de façon synchrone, puis disponibles à la fin
  de l'import du moteur (une seule notification sous `StrictMode`) ;
- double montage de `StrictMode`, changement d'`id`, deux instances isolées ;
- options transmises au constructeur une seule fois ;
- `afterChange` sans payload (repli sur `getValue()`) et démontage avant la fin
  de l'import du moteur.

**Sous React 19**

La même suite unitaire et les mêmes parcours E2E rejoués avec React 19.3 :
`react` et `react-dom` sont aliasés vers le paquet workspace [`react19/`](./react19/package.json)
(React 19 réel, installé par `pnpm install`), sans modifier le code source.
Chaque passe vérifie la version réellement chargée : `src/react-version.test.tsx`
compare `React.version` à `REACT_MAJOR`, et chaque projet Playwright correspondant
(`chromium-react19`, `firefox-react19`, `webkit-react19`) vérifie
`data-react-version` sur la démo — un alias raté fait échouer les tests, il ne
peut pas passer inaperçu.

**Bout en bout (Chromium, Firefox et WebKit, sur la démo réelle)**

- rendu, aperçu, compteur, absence d'erreur de page ;
- frappe clavier, collage, annuler/rétablir, dépôt d'image ;
- barre d'outils : gras, tableau, lien, image (sélecteur de fichiers), formule ;
- raccourcis du moteur : `Ctrl+B`, `Ctrl+1` ;
- `externals` : un graphique ECharts est rendu quand `echarts` est fourni, et
  l'avertissement « Package echarts not found » disparaît.

**SSR et paquet**

- `test:ssr` construit une entrée SSR avec Vite, l'importe dans Node et vérifie
  que `renderToString` rend le conteneur sans charger cherry-markdown ;
- `test:package` installe le tarball publié dans un projet React 18 vierge,
  typecheck, build, puis rend le composant en SSR depuis Node.

### Limites connues

- **CodeMirror n'est pas testé en unitaire** : jsdom ne rend ni la barre d'outils
  ni les hauteurs, et les comportements d'édition (frappe, collage, historique)
  ne sont vérifiés que dans un vrai navigateur, via Playwright.
- **Pas d'application Next.js de test** : le SSR est vérifié par un build SSR
  Vite et un rendu Node ; l'intégration à un framework SSR n'est pas exercée.
- **Un écart WebKit connu**, identique sous React 18 et React 19 : sous WebKit,
  après `Ctrl+Fin` dans l'éditeur, le menu « 插入 » de la barre d'outils ne
  s'ouvre plus (le dropdown reste
  `display: none`). C'est le comportement du moteur cherry-markdown, pas du
  wrapper : les tests de menu se contentent donc du focus sur l'éditeur. Le
  reste (collage, glisser-déposer via `DataTransfer`, `Ctrl+B`, `Ctrl+1`,
  annuler/rétablir, `Ctrl+Fin` lui-même) est vérifié sous WebKit.
  Ce scénario est encodé dans [`e2e/ecart-webkit.spec.ts`](./e2e/ecart-webkit.spec.ts)
  et marqué `test.fail` : il exige que le menu s'ouvre à **chacune** de ses
  5 tentatives, ce qui le rend vert tant que le bug est présent (l'écart se
  reproduit presque toujours) et fait échouer la CI dès que le menu s'ouvre à
  nouveau — il faudra alors retirer le marqueur, pas assouplir l'assertion.
- La barre d'outils n'est pas couverte bouton par bouton : les entrées testées
  (tableau, lien, image, formule) prouvent le câblage outil → `afterChange` →
  `onChange`, le reste étant des fonctionnalités du moteur cherry-markdown.
- Les options (`engine`, `toolbars`, `externals`…) restent lues au montage et
  ne sont pas rechargées à chaud.

## Compatibilité

- React ≥ 18 : le composant est testé sous React 18.3 et React 19.3 (unitaire
  et bout en bout), y compris le double montage de `StrictMode` et
  l'asynchronie de `ref`/`onReady`.
- SSR : le composant se rend côté serveur (un simple conteneur), et charge
  cherry-markdown dans un effet au montage. Aucun accès à `window` à l'import.
- cherry-markdown ≥ 0.11 : l'API `new Cherry({ el, value })` remplace l'ancienne
  initialisation par `id` seul, et `cherry-markdown` fournit ses propres styles.

## Origine et crédits

Ce dépôt (`Angra974/react-cherry-markdown`) est un fork maintenu de
[`dangojs/react-cherry-markdown`](https://github.com/dangojs/react-cherry-markdown),
le wrapper React d'origine, qui n'est plus maintenu : c'est cette version qui sert
désormais de dépôt officiel. Le composant encapsule
[`cherry-markdown`](https://github.com/Tencent/cherry-markdown) (Tencent).

La licence MIT du projet d'origine est conservée telle quelle : le fichier
[`LICENSE`](./LICENSE) garde son copyright initial (© 2022 Jared Wang), et
l'attribution à ces deux projets reste la référence.

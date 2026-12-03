# react-cherry-markdown

Composant React pour [cherry-markdown](https://github.com/Tencent/cherry-markdown).

## Stack

- **pnpm** (gestionnaire de paquets)
- **Vite 5** (serveur de démo et build de la librairie en ESM)
- **React 18**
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
| `onReady` | `(cherry: Cherry) => void` | Appelé une fois l'éditeur monté |
| `id` | `string` | Identifiant du noeud de montage (généré si absent) |
| `className`, `style` | | Appliqués au conteneur |
| autres | `CherryOptions` | `engine`, `toolbars`, `externals`, `locale`… |

Les options de configuration sont lues **au montage**. Pour changer de configuration
en cours de route, remonter le composant avec une autre `key`.

La ref expose l'instance cherry-markdown : `getValue()`, `setValue(md)`,
`insert(md)`, `destroy()`, `on(event, cb)`…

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
pnpm lint           # biome check (src, e2e, configs)
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest (jsdom : montage, value/onChange, StrictMode, id, deux instances)
pnpm test:coverage  # idem + couverture, seuils bloquants
pnpm test:e2e       # Playwright : démo dans un vrai Chromium
pnpm test:package   # pnpm pack + installation réelle dans un projet React 18 vierge
pnpm build          # lint + dist/index.js + dist/style.css + déclarations
```

## Compatibilité

- React ≥ 18 (le composant gère le double montage de `StrictMode`).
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

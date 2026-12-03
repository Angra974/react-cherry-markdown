import { fileURLToPath } from "node:url";

/**
 * Les deux versions de React cohabitent dans le dépôt : React 18 est la version
 * de référence (dépendances racine), React 19 vit dans son propre paquet
 * workspace (`react19/`). Il lui faut sa propre copie pour que le
 * `require('react')` interne de `react-dom` 19 trouve bien React 19 — un simple
 * alias npm (`react-dom19@npm:react-dom@19`) laisse pnpm apparier ce peer avec
 * le React 18 de la racine.
 *
 * L'alias réécrit les spécifieurs réels — y compris les sous-chemins
 * `react/jsx-runtime` injectés par le plugin JSX — pour que le composant, les
 * tests et la démo tournent sur React 19 sans changer une ligne de source.
 */
const RACINE = fileURLToPath(new URL("./react19/node_modules/", import.meta.url));

export const react19Alias = [
  { find: /^react$/, replacement: `${RACINE}react` },
  { find: /^react\/(.+)$/, replacement: `${RACINE}react/$1` },
  { find: /^react-dom$/, replacement: `${RACINE}react-dom` },
  { find: /^react-dom\/(.+)$/, replacement: `${RACINE}react-dom/$1` },
];

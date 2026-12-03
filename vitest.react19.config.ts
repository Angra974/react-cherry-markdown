import { defineConfig, mergeConfig } from "vitest/config";
import { react19Alias } from "./react19.alias";
import baseConfig from "./vite.config";

/**
 * Même configuration que `vite.config.ts` (environnement jsdom, setup, fichiers
 * de test) : seule la résolution de React change. La couverture reste mesurée
 * par la passe React 18 — ici on vérifie le comportement, pas un seuil.
 *
 * `@testing-library/react` publie un build CJS (`main`) et un build ESM
 * (`module`). Chargé en CJS, il résout `react-dom` par `require` Node, en
 * dehors de l'alias : on sert explicitement son build ESM, dont les imports
 * statiques passent par Vite.
 */
export default defineConfig(
  mergeConfig(baseConfig, {
    resolve: {
      alias: [
        ...react19Alias,
        {
          find: /^@testing-library\/react$/,
          replacement: "@testing-library/react/dist/@testing-library/react.esm.js",
        },
      ],
    },
    test: {
      env: { REACT_MAJOR: "19" },
      coverage: { enabled: false },
    },
  })
);

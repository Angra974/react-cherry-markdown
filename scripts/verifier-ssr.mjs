// Vérifie le rendu serveur : `vite build --ssr` produit un module que Node
// importe, puis `renderToString` doit rendre le conteneur sans exécuter
// cherry-markdown (qui lit `window` dès son évaluation).
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const racine = fileURLToPath(new URL("..", import.meta.url));

if (typeof window !== "undefined") {
  throw new Error("ce script doit tourner dans Node, pas dans un navigateur");
}

// La sortie reste dans le projet pour que Node résolve react depuis node_modules.
const cache = join(racine, "node_modules/.cache");
mkdirSync(cache, { recursive: true }); // absent d'une installation fraîche (CI)
const sortie = mkdtempSync(join(cache, "verif-ssr-"));

try {
  await build({
    configFile: false,
    logLevel: "warn",
    plugins: [react()],
    build: {
      ssr: join(racine, "scripts/ssr/entree.tsx"),
      outDir: sortie,
      emptyOutDir: true,
      minify: false,
      rollupOptions: {
        external: ["react", "react-dom", "react-dom/server", "cherry-markdown"],
      },
    },
  });

  const { rendre } = await import(pathToFileURL(join(sortie, "entree.js")).href);
  const html = rendre();
  const attendu = '<div id="ssr"></div>';

  if (html !== attendu) throw new Error(`rendu SSR inattendu : ${html}`);
  console.log(`SSR vérifié : ${html}`);
} finally {
  rmSync(sortie, { recursive: true, force: true });
}

// Vérifie le paquet tel qu'il sera publié : `pnpm pack` produit un tarball,
// installé dans un projet React 18 vierge hors du dépôt. Le typage et le build
// de ce projet prouvent que `exports`, `types`, `files` et le CSS publié sont
// consommables.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = fileURLToPath(new URL("..", import.meta.url));
const travail = mkdtempSync(join(tmpdir(), "verif-paquet-"));

const executer = (commande, args, cwd) => {
  execFileSync(commande, args, { cwd, stdio: "inherit" });
};

const ecrire = (chemin, contenu) => {
  mkdirSync(join(travail, chemin, ".."), { recursive: true });
  writeFileSync(join(travail, chemin), contenu);
};

try {
  // 1. Construire et empaqueter la librairie.
  executer("pnpm", ["run", "build"], racine);
  executer("pnpm", ["pack", "--pack-destination", travail], racine);
  const tarball = readdirSync(travail).find((fichier) => fichier.endsWith(".tgz"));
  if (!tarball) throw new Error("pnpm pack n'a produit aucun tarball");

  // 2. Projet consommateur, hors du dépôt et sans lien vers la source.
  ecrire(
    "package.json",
    `${JSON.stringify(
      { name: "consommateur-du-paquet", private: true, type: "module" },
      null,
      2
    )}\n`
  );
  ecrire(
    "index.html",
    '<!doctype html>\n<html lang="fr">\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n'
  );
  ecrire(
    "src/main.tsx",
    `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CherryEditor } from "@tuanjs/react-cherry-markdown";
import "@tuanjs/react-cherry-markdown/style.css";

const racine = document.getElementById("root");
if (!racine) throw new Error("noeud #root absent");

createRoot(racine).render(
  <StrictMode>
    <CherryEditor value={"# Depuis le paquet"} editor={{ height: "320px" }} />
  </StrictMode>
);
`
  );
  ecrire(
    "tsconfig.json",
    `${JSON.stringify(
      {
        compilerOptions: {
          target: "ES2020",
          lib: ["ES2020", "DOM", "DOM.Iterable"],
          module: "ESNext",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: ["vite/client"],
        },
        include: ["src"],
      },
      null,
      2
    )}\n`
  );
  ecrire(
    "vite.config.ts",
    'import react from "@vitejs/plugin-react";\nimport { defineConfig } from "vite";\n\nexport default defineConfig({ plugins: [react()] });\n'
  );

  executer(
    "npm",
    [
      "install",
      "--no-audit",
      "--no-fund",
      join(travail, tarball),
      "react@^18.3.1",
      "react-dom@^18.3.1",
    ],
    travail
  );
  executer(
    "npm",
    [
      "install",
      "--no-audit",
      "--no-fund",
      "--save-dev",
      "typescript@^5.6.3",
      "vite@^5.4.2",
      "@vitejs/plugin-react@^4.3.1",
      "@types/react@^18.3.12",
      "@types/react-dom@^18.3.1",
    ],
    travail
  );

  // 3. Les déclarations et le bundle publiés doivent être utilisables.
  executer("npx", ["tsc", "--noEmit"], travail);
  executer("npx", ["vite", "build"], travail);

  // 4. Le paquet doit aussi s'importer et se rendre dans Node (SSR) : le
  // moteur n'est chargé que dans un effet, donc jamais côté serveur.
  ecrire(
    "ssr.mjs",
    `import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { CherryEditor } from "@tuanjs/react-cherry-markdown";

const html = renderToString(
  createElement(CherryEditor, { id: "ssr-consommateur", value: "# SSR" })
);
if (html !== '<div id="ssr-consommateur"></div>') {
  throw new Error("rendu SSR inattendu : " + html);
}
console.log("paquet rendu en SSR :", html);
`
  );
  executer("node", ["ssr.mjs"], travail);

  const lister = (dossier) =>
    readdirSync(dossier, { withFileTypes: true }).flatMap((entree) => {
      const chemin = join(dossier, entree.name);
      return entree.isDirectory() ? lister(chemin) : [chemin];
    });
  const fichiers = lister(join(travail, "dist")).map((chemin) => chemin.split(/[\\/]/).pop());
  const js = fichiers.find((fichier) => fichier.endsWith(".js"));
  const css = fichiers.find((fichier) => fichier.endsWith(".css"));
  if (!js) throw new Error("aucun JavaScript produit par le consommateur");
  if (!css) throw new Error("le CSS du paquet n'a pas été résolu");

  console.log(`paquet vérifié : ${tarball} → types, build (${js}) et CSS (${css})`);
} finally {
  rmSync(travail, { recursive: true, force: true });
}

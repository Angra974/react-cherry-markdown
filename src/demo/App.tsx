import { version as reactVersion, useCallback, useRef, useState } from "react";
import CherryEditor, { type CherryEditorType } from "../cherry-editor";

const EXEMPLE = `# Carnet d'écriture

Un éditeur Markdown complet, piloté depuis React : le contenu affiché ci-dessous
est la **prop \`value\`** du composant, tenue à jour par \`onChange\`.

## Ce que gère le composant

- le montage et la destruction de l'instance cherry-markdown ;
- la synchronisation \`value\` → éditeur (sans casser le curseur) ;
- l'exposition de l'instance via la \`ref\` : \`getValue\`, \`setValue\`, \`insert\`…

## Un tableau

| Élément | Rôle |
| --- | --- |
| \`value\` | Markdown affiché |
| \`onChange\` | Markdown courant |
| \`ref\` | instance \`Cherry\` |

## Un bloc de code

\`\`\`js
const editor = ref.current;
editor.setValue("# Nouveau document");
\`\`\`

> Les options du moteur (\`engine\`, \`toolbars\`, \`externals\`…) sont lues au montage.
`;

export default function App() {
  const [markdown, setMarkdown] = useState(EXEMPLE);
  const editorRef = useRef<CherryEditorType | undefined>(undefined);

  const chargerExemple = useCallback(() => {
    editorRef.current?.setValue(EXEMPLE);
    setMarkdown(EXEMPLE);
  }, []);

  const vider = useCallback(() => {
    editorRef.current?.setValue("");
    setMarkdown("");
  }, []);

  const mots = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;

  return (
    <div className="page" data-react-version={reactVersion}>
      <header className="entete">
        <div>
          <p className="surtitre">Démo Vite + React {reactVersion.split(".")[0]}</p>
          <h1>react-cherry-markdown</h1>
          <p className="resume">
            <code>&lt;CherryEditor /&gt;</code> encapsule{" "}
            <a href="https://github.com/Tencent/cherry-markdown">cherry-markdown</a> : contenu
            contrôlé, instance accessible par la ref.
          </p>
        </div>
        <div className="actions">
          <button type="button" onClick={chargerExemple}>
            Recharger l'exemple
          </button>
          <button type="button" className="discret" onClick={vider}>
            Vider
          </button>
        </div>
      </header>

      <section className="carte">
        <CherryEditor
          ref={editorRef}
          value={markdown}
          onChange={setMarkdown}
          editor={{ height: "560px" }}
        />
      </section>

      <section className="carte">
        <div className="carte-entete">
          <h2>Valeur contrôlée</h2>
          <span>
            {markdown.length} caractères · {mots} mots
          </span>
        </div>
        <pre className="source">{markdown || "(document vide)"}</pre>
      </section>

      <footer className="origine">
        Fork maintenu de{" "}
        <a href="https://github.com/dangojs/react-cherry-markdown">dangojs/react-cherry-markdown</a>
        , le wrapper d'origine, construit sur{" "}
        <a href="https://github.com/Tencent/cherry-markdown">cherry-markdown</a>. Licence MIT,
        copyright initial conservé.
      </footer>
    </div>
  );
}

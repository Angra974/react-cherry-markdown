import * as echarts from "echarts";
import { createRoot } from "react-dom/client";
import CherryEditor from "../../src/cherry-editor";

// `:bar:` dans la première cellule transforme la table en graphique : Cherry a
// alors besoin d'echarts, fourni par la prop `externals` du wrapper.
const GRAPHIQUE = `# Ventes

| :bar: | Ventes |
| --- | --- |
| janvier | 12 |
| février | 34 |
`;

const racine = document.getElementById("root");
if (!racine) throw new Error("Élément #root absent du fixture echarts.");

createRoot(racine).render(
  <CherryEditor
    id="graphique"
    value={GRAPHIQUE}
    externals={{ echarts }}
    engine={{ syntax: { table: { enableChart: true } } }}
    editor={{ height: "420px" }}
  />
);

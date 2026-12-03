import { renderToString } from "react-dom/server";
import CherryEditor from "../../src/cherry-editor";

// Entrée du build SSR : le composant doit se rendre sans toucher à `window`.
export const rendre = () => renderToString(<CherryEditor id="ssr" value="# SSR" />);

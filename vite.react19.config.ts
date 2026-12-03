import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { react19Alias } from "./react19.alias";

/**
 * Serveur de démo pour la passe bout en bout sous React 19 : même `index.html`,
 * même démo, même code, seule la résolution de React change. Port distinct pour
 * que Playwright serve les deux versions en parallèle.
 */
export default defineConfig({
  plugins: [react()],
  resolve: { alias: react19Alias },
  server: {
    host: "127.0.0.1",
    port: 5175,
    strictPort: true,
  },
});

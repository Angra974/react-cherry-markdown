/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text"],
      include: ["src/cherry-editor.tsx", "src/index.ts"],
      thresholds: { lines: 100, statements: 100, functions: 100, branches: 100 },
    },
    server: {
      deps: {
        // `main` de cherry-markdown est un bundle CJS dans un paquet `type: module` :
        // l'inliner laisse Vite gérer l'interop comme dans le navigateur.
        inline: ["cherry-markdown"],
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "index.js",
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "cherry-markdown"],
    },
  },
});

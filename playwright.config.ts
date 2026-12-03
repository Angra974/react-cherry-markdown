import { defineConfig, devices } from "@playwright/test";

const PORT = 5174;
const PORT_REACT19 = 5175;
const baseURL = `http://127.0.0.1:${PORT}`;
const baseURLReact19 = `http://127.0.0.1:${PORT_REACT19}`;

const projet = (nom: string, appareil: string, url: string, reactMajor?: string) => ({
  name: nom,
  use: { ...devices[appareil], baseURL: url },
  // Lu par les specs (voir `e2e/demo.spec.ts`) : chaque projet prouve la
  // version de React que son serveur sert réellement.
  metadata: { reactMajor: reactMajor ?? "18" },
});

export default defineConfig({
  testDir: "./e2e",
  timeout: 40_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    projet("chromium", "Desktop Chrome", baseURL),
    projet("firefox", "Desktop Firefox", baseURL),
    projet("webkit", "Desktop Safari", baseURL),
    projet("chromium-react19", "Desktop Chrome", baseURLReact19, "19"),
    projet("firefox-react19", "Desktop Firefox", baseURLReact19, "19"),
    projet("webkit-react19", "Desktop Safari", baseURLReact19, "19"),
  ],
  webServer: [
    {
      command: `pnpm exec vite --host 127.0.0.1 --port ${PORT} --strictPort`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: "pnpm exec vite --config vite.react19.config.ts",
      url: baseURLReact19,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});

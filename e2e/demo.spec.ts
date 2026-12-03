import { expect, test } from "@playwright/test";

const COMPTEUR = ".carte-entete span";

test.describe("démo CherryEditor", () => {
  test("sert la version de React annoncée par le projet", async ({ page }, testInfo) => {
    // Chaque projet Playwright déclare la version qu'il sert (18 ou 19) : ce
    // test échoue si l'alias React 19 ne prend pas effet.
    const attendue = String(testInfo.project.metadata.reactMajor ?? "18");

    await page.goto("/");

    await expect(page.locator(".page")).toHaveAttribute(
      "data-react-version",
      new RegExp(`^${attendue}\\.`)
    );
    await expect(page.locator(".cherry")).toHaveCount(1);
  });

  test("affiche l'éditeur, l'aperçu et le contenu initial", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (erreur) => erreurs.push(erreur.message));

    await page.goto("/");

    await expect(page.locator(".cherry")).toHaveCount(1);
    await expect(page.locator(COMPTEUR)).toHaveText("732 caractères · 121 mots");

    const apercu = page.locator(".cherry-previewer");
    await expect(apercu.locator("h1")).toHaveText("Carnet d'écriture");
    await expect(apercu.locator("table")).toHaveCount(1);
    await expect(apercu.locator("pre")).toContainText("editor.setValue");

    expect(erreurs).toEqual([]);
  });

  test("la frappe clavier met à jour la valeur contrôlée", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    const avant = (await source.textContent()) ?? "";

    await page.locator(".cm-content").click();
    await page.keyboard.type("ABC");

    await expect(source).toContainText("ABC");
    await expect
      .poll(async () => ((await source.textContent()) ?? "").length)
      .toBe(avant.length + 3);
    await expect(page.locator(COMPTEUR)).toContainText("735 caractères");
  });

  test("la barre d'outils écrit dans le Markdown", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    const avant = (await source.textContent()) ?? "";

    await page.locator('.cherry-toolbar [title="加粗"]').click();

    await expect(source).toContainText("**加粗**");
    await expect
      .poll(async () => ((await source.textContent()) ?? "").length)
      .toBeGreaterThan(avant.length);
  });

  test("Vider remet à zéro, Recharger restaure l'exemple", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Vider" }).click();
    await expect(page.locator(COMPTEUR)).toHaveText("0 caractères · 0 mots");
    await expect(page.locator(".source")).toHaveText("(document vide)");
    await expect(page.locator(".cherry-previewer h1")).toHaveCount(0);

    await page.getByRole("button", { name: "Recharger l'exemple" }).click();
    await expect(page.locator(COMPTEUR)).toHaveText("732 caractères · 121 mots");
    await expect(page.locator(".cherry-previewer h1")).toHaveText("Carnet d'écriture");
    await expect(page.locator(".cherry-previewer table")).toHaveCount(1);
  });

  test("après Vider, la frappe repart d'un document vide", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Vider" }).click();
    await expect(page.locator(COMPTEUR)).toHaveText("0 caractères · 0 mots");

    await page.locator(".cm-content").click();
    await page.keyboard.type("Titre");

    await expect(page.locator(".source")).toContainText("Titre");
    await expect(page.locator(COMPTEUR)).toContainText("5 caractères");
  });

  test("affiche l'attribution du fork et les liens d'origine", async ({ page }) => {
    await page.goto("/");

    const pied = page.locator("footer.origine");
    await expect(pied).toContainText("Fork maintenu de");
    await expect(pied.getByRole("link", { name: "dangojs/react-cherry-markdown" })).toHaveAttribute(
      "href",
      "https://github.com/dangojs/react-cherry-markdown"
    );
    await expect(pied.getByRole("link", { name: "cherry-markdown", exact: true })).toHaveAttribute(
      "href",
      "https://github.com/Tencent/cherry-markdown"
    );
  });
});

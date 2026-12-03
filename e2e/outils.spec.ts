import { type Page, expect, test } from "@playwright/test";

const COMPTEUR = ".carte-entete span";
const CELLULE_TABLEAU =
  '.cherry-insert-table-menu:visible .cherry-insert-table-menu-item[data-row="2"][data-col="3"]';
const PNG_1X1 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

/**
 * Place le curseur à la fin du document (raccourcis : la position compte).
 *
 * Réservé aux tests de raccourcis : sous WebKit, `Control+End` dans l'éditeur
 * laisse ensuite le menu « 插入 » fermé (comportement du moteur cherry-markdown,
 * voir « Limites connues » et `ecart-webkit.spec.ts`). Les autres tests se
 * contentent d'un clic dans l'éditeur.
 */
async function finDuDocument(page: Page) {
  await page.locator(".cm-content").click();
  await page.keyboard.press("Control+End");
}

/** Ouvre le menu « 插入 » de la barre d'outils et clique sur une entrée. */
async function inserer(page: Page, titre: string) {
  await page.locator(".cherry-toolbar-insert").click();
  await page
    .locator(`.cherry-dropdown[name="insert"] .cherry-dropdown-item[title="${titre}"]`)
    .click();
}

test.describe("barre d'outils", () => {
  test("insère un tableau Markdown rendu dans l'aperçu", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();

    await inserer(page, "表格");
    const cellule = page.locator(CELLULE_TABLEAU);
    await cellule.hover();
    await cellule.click();

    await expect(source).toContainText("| Header | Header | Header |");
    await expect(source).toContainText("| ------ | ------ | ------ |");
    await expect(page.locator(".cherry-previewer table")).toHaveCount(2);
  });

  test("insère un lien", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    const avant = ((await source.textContent()) ?? "").length;
    await page.locator(".cm-content").click();

    await inserer(page, "超链接");

    await expect(source).toContainText("[超链接](http://url.com)");
    await expect
      .poll(async () => ((await source.textContent()) ?? "").length)
      .toBeGreaterThan(avant);
    await expect(page.locator(COMPTEUR)).toContainText("caractères");
  });

  test("insère une image choisie dans le sélecteur de fichiers", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();

    const [selecteur] = await Promise.all([
      page.waitForEvent("filechooser"),
      inserer(page, "图片"),
    ]);
    await selecteur.setFiles({
      name: "pixel.png",
      mimeType: "image/png",
      buffer: Buffer.from(PNG_1X1, "base64"),
    });

    // cherry ajoute la taille à l'alt : `![pixel#S #60% #auto](data:…)`.
    await expect(source).toContainText("![pixel");
    await expect(source).toContainText("](data:image/png;base64,");
    await expect(page.locator(".cherry-previewer img")).toHaveCount(1);
  });

  test("insère une formule rendue dans l'aperçu", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();

    await inserer(page, "公式");
    const symbole = page.locator(".cherry-formula-item").first();
    await symbole.click();

    await expect(source).toContainText("$ \\times $");
    await expect(page.locator('.cherry-previewer [class*="cherry-math"]')).toHaveCount(1);
  });

  test("les raccourcis clavier du moteur remontent par onChange", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await finDuDocument(page);

    await page.keyboard.press("Enter");
    await page.keyboard.type("mot");
    await page.keyboard.press("Shift+Home");
    await page.keyboard.press("Control+b");
    await expect(source).toContainText("**mot**");

    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    await page.keyboard.type("titre");
    await page.keyboard.press("Control+1");
    await expect(source).toContainText("\n# titre");
  });
});

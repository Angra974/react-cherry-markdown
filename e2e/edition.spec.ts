import { type Locator, expect, test } from "@playwright/test";

const PNG_1X1 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

const longueur = async (source: Locator) => ((await source.textContent()) ?? "").length;

test.describe("édition dans le navigateur", () => {
  test("coller du texte met à jour la valeur contrôlée", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();
    await page.keyboard.press("Control+End");

    const avant = await longueur(source);
    await page.evaluate((texte) => {
      const donnees = new DataTransfer();
      donnees.setData("text/plain", texte);
      const evenement = new ClipboardEvent("paste", { bubbles: true, cancelable: true });
      // Firefox n'expose pas `clipboardData` via le constructeur : on l'attache.
      Object.defineProperty(evenement, "clipboardData", { value: donnees });
      document.querySelector(".cm-content")?.dispatchEvent(evenement);
    }, "COLLE-ICI");

    await expect(source).toContainText("COLLE-ICI");
    await expect.poll(() => longueur(source)).toBe(avant + "COLLE-ICI".length);
  });

  test("annuler et rétablir une frappe restent synchronisés", async ({ page }) => {
    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();
    await page.keyboard.press("Control+End");
    const avant = await longueur(source);

    await page.keyboard.type("XYZ");
    await expect.poll(() => longueur(source)).toBe(avant + 3);

    await page.keyboard.press("Control+z");
    await expect.poll(() => longueur(source)).toBe(avant);

    await page.keyboard.press("Control+y");
    await expect.poll(() => longueur(source)).toBe(avant + 3);
  });

  test("déposer une image l'insère en base64 et l'affiche", async ({ page }) => {
    const erreurs: string[] = [];
    page.on("pageerror", (erreur) => erreurs.push(erreur.message));

    await page.goto("/");
    const source = page.locator(".source");
    await page.locator(".cm-content").click();
    await page.keyboard.press("Control+End");

    await page.evaluate((base64) => {
      const octets = Uint8Array.from(atob(base64), (caractere) => caractere.charCodeAt(0));
      const donnees = new DataTransfer();
      donnees.items.add(new File([octets], "pixel.png", { type: "image/png" }));
      const cible = document.querySelector(".cm-content");
      cible?.dispatchEvent(
        new DragEvent("drop", { dataTransfer: donnees, bubbles: true, cancelable: true })
      );
    }, PNG_1X1);

    await expect(source).toContainText("](data:image/png;base64,");
    await expect(page.locator(".cherry-previewer img")).toHaveCount(1);
    expect(erreurs).toEqual([]);
  });
});

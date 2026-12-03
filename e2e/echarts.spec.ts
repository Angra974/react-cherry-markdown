import { expect, test } from "@playwright/test";

test.describe("externals / echarts", () => {
  test("sans externals, cherry signale l'absence d'echarts", async ({ page }) => {
    const avertissements: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "warning") avertissements.push(message.text());
    });

    await page.goto("/");
    await expect(page.locator(".cherry")).toHaveCount(1);

    await expect
      .poll(() => avertissements.join("\n"))
      .toContain("table-echarts-plugin[init]: Package echarts not found");
  });

  test("avec echarts fourni, la table devient un graphique SVG", async ({ page }) => {
    const avertissements: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "warning") avertissements.push(message.text());
    });

    await page.goto("/e2e/fixtures/echarts.html");

    const graphique = page.locator(".cherry-echarts-wrapper");
    await expect(graphique).toHaveCount(1);
    await expect(graphique.locator("svg")).toHaveCount(1);
    // La promesse de la prop `externals` : plus aucun avertissement de paquet manquant.
    expect(avertissements.join("\n")).not.toContain("Package echarts not found");
  });
});

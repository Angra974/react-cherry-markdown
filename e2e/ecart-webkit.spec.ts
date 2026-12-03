import { expect, test } from "@playwright/test";

/**
 * Écart WebKit observé, encodé pour ne pas disparaître.
 *
 * Sous WebKit (Safari), après `Control+End` dans l'éditeur, le menu « 插入 » de
 * la barre d'outils reste fermé : le dropdown ne s'ouvre pas, même après un
 * second clic, une pause, un survol, ou une remise à zéro du défilement (page
 * et scroller CodeMirror). Chromium et Firefox ouvrent le menu dans la même
 * séquence. C'est le comportement du moteur cherry-markdown, pas du wrapper :
 * `e2e/outils.spec.ts` se contente donc du focus sur l'éditeur pour tester
 * l'insertion — ce qui continue de détecter une régression du menu lui-même.
 *
 * Ce test décrit le comportement *attendu* (le menu s'ouvre) et est marqué
 * `test.fail` : il est vert tant que le bug est là, et la CI passe au rouge dès
 * qu'il se met à passer — signe d'un correctif amont. Il faudra alors retirer
 * le marqueur `test.fail` (et l'écart du README), pas assouplir l'assertion.
 *
 * Cinq tentatives : l'écart se reproduit presque toujours, mais un clic qui
 * échappe à la fenêtre de course peut l'ouvrir (~10 % sous forte charge). En
 * exigeant l'ouverture à *chaque* tentative, on évite qu'un run chanceux fasse
 * croire à un correctif, sans jamais accepter un menu fermé.
 */
const TENTATIVES = 5;

test.describe("écart WebKit connu : menu « 插入 » après Ctrl+Fin", () => {
  test.skip(({ browserName }) => browserName !== "webkit", "écart propre à WebKit (Safari)");

  test.fail(
    true,
    "cherry-markdown laisse le menu 插入 fermé après Control+End sous WebKit : retirer ce test.fail le jour où le test passe."
  );

  test(`ouvre le menu insérer après un Ctrl+Fin (${TENTATIVES} tentatives)`, async ({ page }) => {
    for (let tentative = 1; tentative <= TENTATIVES; tentative += 1) {
      await page.goto("/");
      await expect(page.locator(".cherry")).toHaveCount(1);

      await page.locator(".cm-content").click();
      await page.keyboard.press("Control+End");
      await page.locator(".cherry-toolbar-insert").click();

      // Attente courte : l'ouverture est synchrone dans les moteurs qui marchent.
      await expect(
        page.locator('.cherry-dropdown[name="insert"]'),
        `menu fermé à la tentative ${tentative}/${TENTATIVES}`
      ).toBeVisible({ timeout: 2_000 });
    }
  });
});

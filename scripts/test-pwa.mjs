import assert from "node:assert/strict";
import { chromium, webkit, devices, expect } from "@playwright/test";

export async function testPwa(origin, owner, guest) {
  for (const [device, cookie] of [["iPhone 11", owner], ["iPhone SE", owner], ["iPhone 13", guest], ["Desktop Chrome", owner]]) {
    const mobile = device.startsWith("iPhone");
    const browser = mobile ? await webkit.launch() : await chromium.launch({
      executablePath: process.env.CLARA_CHROME_EXECUTABLE_PATH ||
        (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : undefined),
    });
    try {
      const context = await browser.newContext({ ...devices[device], baseURL: origin });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto("/");
      await expect(page).toHaveURL(origin + "/login");
      const manual = page.locator(".manual-link:visible");
      await expect(manual).toHaveAttribute("href", "/manual.html");
      if (device === "iPhone 11" || !mobile) {
        const opened = context.waitForEvent("page");
        await manual.click();
        const guide = await opened;
        await expect(guide.locator("main h1")).toHaveText("Seu primeiro mês no Clara");
        await guide.emulateMedia({ reducedMotion: "reduce" });
        for (let chapter = 0; chapter < 10; chapter++) {
          await expect(guide.locator("select")).toHaveValue(String(chapter));
          for (let step = 0; step < 3; step++) {
            await guide.locator(".step").nth(step).click();
            await expect(guide.locator("#counter")).toHaveText(`Passo ${step + 1} de 3`);
            assert.ok(await guide.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          }
          await guide.locator("#next").click();
        }
        await expect(guide.locator("select")).toHaveValue("0");
        await guide.close();
        console.log("OK:", device, "manual completo com 30 passos.");
      }
      await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/clara-180.png");
      await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
      const help = page.locator(".install-help");
      if (mobile) {
        await help.locator("summary").click();
        await expect(help.locator("ol")).toBeVisible();
      } else await expect(help).toBeHidden();
      await page.waitForFunction(() => !!navigator.serviceWorker, null, { timeout: 5000 });
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      const [name, value] = cookie.split("=");
      await context.addCookies([{ name, value, url: origin }]);
      await page.goto("/");
      await expect(page.locator(mobile ? ".mobile-nav" : ".sidebar")).toBeVisible();
      await expect(page.locator(mobile ? ".sidebar" : ".mobile-nav")).toBeHidden();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (device === "iPhone 11") {
        const more = page.getByLabel("Mais opções", { exact: true });
        const menu = page.locator(".mobile-menu-list");
        await more.tap();
        const labels = await menu.locator("button").evaluateAll(buttons => buttons.map(b => b.ariaLabel));
        assert.equal(labels.length, 11);
        for (const label of labels) {
          if (!await menu.isVisible()) await more.tap();
          await menu.getByRole("button", { name: label, exact: true }).tap();
          await expect(menu).toBeHidden();
          await expect(page.locator("main h1").first()).toBeVisible();
          await expect(page.locator(".mobile-nav [aria-current=page]")).toBeVisible();
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
          console.log("OK:", device, label);
        }
      }
      if (mobile) {
        await page.getByLabel("Mais opções", { exact: true }).click();
        await expect(help).toBeVisible();
        await expect(manual).toHaveAttribute("href", "/manual.html");
        await page.setViewportSize({ width: devices[device].viewport.height, height: devices[device].viewport.width });
        await expect(page.locator(".mobile-nav")).toBeVisible();
      } else await expect(manual).toHaveAttribute("href", "/manual.html");
      await context.setOffline(true);
      await page.reload();
      await expect(page.getByText("Clara sem conexão")).toBeVisible();
      await context.setOffline(false);
      await page.getByText("Tentar novamente").click();
      await expect(page.locator(mobile ? ".mobile-nav" : ".sidebar")).toBeVisible();
      console.log("OK:", device, "login, navegação, abertura sem rede e reconexão.");
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
}

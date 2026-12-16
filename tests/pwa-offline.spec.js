const { test, expect } = require('@playwright/test');

test('the app reloads offline after the service worker activates', async ({ page, context }) => {
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#app h1')).toHaveText('Edge Trainer');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  await page.reload();

  await expect(page.locator('#app h1')).toHaveText('Edge Trainer');
  await expect(page.locator('#app')).toContainText('Mental Maths');
});

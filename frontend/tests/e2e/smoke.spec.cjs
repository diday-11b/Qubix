const { test, expect } = require('playwright/test');

const enabledGames = [
  ['/games/ship-battle/', 'Ship Battle'],
  ['/games/alien-spelling/', 'Alien Spelling Shuttle'],
  ['/games/rabbit-racing/', 'Rabbit Racing'],
  ['/games/balloon-pop-math-sprint/', 'Balloon Pop Math Sprint'],
  ['/games/wheel-spin-carnival/', 'Wheel Spin Carnival'],
];

test('homepage and game catalog load without horizontal overflow', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Qubix/);
  await expect(page.locator('body')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBeTruthy();

  await page.goto('/games/');
  await expect(page).toHaveTitle(/Choose a Game/);
  await expect(page.locator('#game-app')).toBeVisible();
});

for (const [path, title] of enabledGames) {
  test(`${title} route loads`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(new RegExp(title));
    await expect(page.locator('body')).toBeVisible();
  });
}

test('Coming Soon games remain unavailable in the catalog', async ({ page }) => {
  await page.goto('/games/');
  const claw = page.locator('[data-game="claw-machine-toy-drop"]');
  const potion = page.locator('[data-game="potion-lab-alchemy"]');
  await expect(claw.locator('.game-availability--soon')).toHaveText('Coming Soon');
  await expect(potion.locator('.game-availability--soon')).toHaveText('Coming Soon');
});

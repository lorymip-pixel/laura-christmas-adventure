const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/?test=1', { waitUntil: 'networkidle' });
  await page.waitForSelector('#phaser canvas', { timeout: 30000 });
  await page.waitForFunction(() => window.__LAURA_RPG_TEST__?.getPlayer(), null, { timeout: 15000 });

  const canvas = await page.locator('#phaser canvas').first();
  const size = await canvas.evaluate(el => ({ width: el.width, height: el.height }));
  assert.deepEqual(size, { width: 640, height: 400 }, 'Phaser canvas should be 640x400');

  const sceneName = await page.locator('#sceneName').innerText();
  assert.equal(sceneName, 'Officina di Babbo Natale');

  // Exercise the real interaction path with Santa at a reachable position.
  await page.evaluate(() => {
    const test = window.__LAURA_RPG_TEST__;
    const player = test.getPlayer();
    player.setPosition(350, 300);
    test.interact();
  });
  await page.waitForFunction(() => !document.querySelector('#dialogue').hidden);
  assert.match(await page.locator('#speaker').innerText(), /Babbo Natale/);
  assert.match(await page.locator('#line').innerText(), /consegna molto speciale/i);
  // Close the complete multi-line dialogue before testing movement; an open
  // dialogue intentionally pauses the game loop and blocks player movement.
  while (await page.locator('#dialogue').isVisible()) {
    await page.locator('#advance').click();
  }

  // HUD panels and mobile controls must be wired and visible.
  await page.locator('[data-panel="journal"]').click();
  assert.ok(await page.locator('#panel').isVisible());
  await page.locator('#panelClose').click();
  assert.ok(await page.locator('#panel').isHidden());
  await page.locator('[data-move="right"]').dispatchEvent('pointerdown');
  const moved = await page.evaluate(async () => {
    const p = window.__LAURA_RPG_TEST__.getPlayer();
    const before = p.x;
    await new Promise(resolve => setTimeout(resolve, 250));
    return p.x > before;
  });
  await page.locator('[data-move="right"]').dispatchEvent('pointerup');
  assert.ok(moved, 'touch movement should move the player');
  assert.deepEqual(errors, [], 'browser should not report uncaught JS errors');
  console.log('PASS: Phaser runtime, scene, dialogue, journal, touch movement, no page errors');
  await page.screenshot({ path: 'artifacts/browser-smoke.png', fullPage: true });
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });

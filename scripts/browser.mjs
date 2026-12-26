/* global document, innerWidth */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch();
try {
  for (const width of [320, 1100]) {
    const page = await browser.newPage({ offline: true, viewport: { width, height: 860 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (!request.url().startsWith('file:')) errors.push(request.url());
    });
    await page.goto(pathToFileURL('dist/demo/index.html').href);
    const output = page.locator('#results');
    assert.match(await output.innerText(), /IDs differ/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByText('Matching pair', { exact: true }).click();
    assert.match(await output.innerText(), /Matching pair/);
    await page.getByText('GA4 revenue', { exact: true }).click();
    assert.match(await output.innerText(), /Item subtotal/);
    await page.locator('textarea').fill('{');
    assert.match(await output.innerText(), /Invalid JSON/);
    await page.locator('#file').setInputFiles('examples/matched.json');
    await page.waitForFunction(() =>
      document.querySelector('#results').textContent.includes('Matching pair'),
    );
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}

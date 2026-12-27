/* global document, innerWidth */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL, URL } from 'node:url';

const browser = await chromium.launch();
try {
  for (const width of [320, 1100]) {
    const page = await browser.newPage({ offline: true, viewport: { width, height: 860 } });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (!/^(file|blob):/.test(request.url())) errors.push(request.url());
    });
    await page.goto(pathToFileURL('dist/demo/index.html').href);
    const output = page.locator('#results');
    assert.match(await output.innerText(), /IDs differ/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const topic = page.locator('#topic');
    assert.match(await topic.innerText(), /two events diverge/);
    const contact = new URL(await page.locator('.primary').getAttribute('href'));
    assert.equal(contact.origin + contact.pathname, 'https://kolovsky.dev/contact/');
    assert.equal(contact.searchParams.get('project'), 'checkout-inspector');
    assert.equal(contact.searchParams.get('utm_content'), 'demo_contact');
    const download = page.waitForEvent('download');
    await page.locator('#download').click();
    const file = await download;
    assert.equal(file.suggestedFilename(), 'checkout-inspector-report.html');
    const html = await readFile(await file.path(), 'utf8');
    assert.match(html, /IDs differ/);
    assert.doesNotMatch(html, /TEST-42|sale-42|retry-42|kolovsky\.dev|<script/i);
    await page.getByText('Matching pair', { exact: true }).click();
    assert.match(await output.innerText(), /Matching pair/);
    assert.match(await topic.innerText(), /next order/);
    const sample = JSON.parse(await page.locator('textarea').inputValue());
    sample.events[0].paymentMethod = 'wallet';
    await page.locator('textarea').fill(JSON.stringify(sample));
    assert.match(await page.locator('#case').getAttribute('href'), /work\/wallets\//);
    await page.getByText('GA4 revenue', { exact: true }).click();
    assert.match(await output.innerText(), /Item subtotal/);
    assert.match(await topic.innerText(), /shipping or tax/);
    assert.match(await page.locator('#case').getAttribute('href'), /work\/purchase-tracking\//);
    await page.locator('textarea').fill('{');
    assert(await page.locator('#help').isHidden());
    assert(await page.locator('#download').isHidden());
    assert.match(await output.innerText(), /Invalid JSON/);
    await page.locator('#file').setInputFiles('examples/matched.json');
    await page.waitForFunction(() =>
      document.querySelector('#results').textContent.includes('Matching pair'),
    );
    assert(await page.locator('#download').isVisible());
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}

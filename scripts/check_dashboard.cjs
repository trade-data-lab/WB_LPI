const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    const page = await browser.newPage({acceptDownloads: true, viewport: {width: 1440, height: 1000}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', event => { if (event.type() === 'error') errors.push(event.text()); });
    const waitForData = () => page.locator('#controls-and-results').waitFor({state: 'visible', timeout: 10000});
    const value = selector => page.locator(selector).innerText();
    const switchTab = async tab => {
      const link = `[data-tab="${tab}"]`;
      await page.locator(link).click();
      await page.locator(`${link}[aria-current="page"]`).waitFor({state: 'visible'});
      if (tab === 'sources') await page.locator('#sources').waitFor({state: 'visible'});
      else await waitForData();
    };

    await page.goto(process.argv[2] || 'http://127.0.0.1:8765/');
    await waitForData();
    assert.match(await value('#scope'), /2023–2024 · 224개 경제권 · 21개 지표/);
    assert.match(await value('#metric-count'), /163/);
    assert.match(await value('#metric-median'), /^4\.4/);
    assert.match(await value('#compare-table'), /2024\s+4\.1\s+5\.6/);
    assert.match(await value('#change-caption'), /공통 162개 경제권/);
    await page.locator('#country-search').fill('KOR');
    assert.equal(await page.locator('#observation-table tbody tr').count(), 1);
    assert.match(await value('#observation-table'), /KOR\s+4\.1/);
    await page.locator('#country-search').fill('');
    await page.locator('#next-page').click();
    assert.match(await value('#page-summary'), /^16–30/);

    const partial = page.waitForEvent('download');
    await page.locator('#slice-csv').click();
    const selected = await partial;
    assert.equal(selected.suggestedFilename(), 'CT_DT_M_MD_2024.csv');
    assert.equal((await fs.readFile(await selected.path(), 'utf8')).split('\r\n').length, 164);

    const ids = await page.locator('#indicator option').evaluateAll(items => items.map(item => item.value));
    assert.equal(ids.length, 21);
    for (const id of ids) {
      await page.locator('#indicator').selectOption(id);
      const variants = await page.locator('#variant option').evaluateAll(items => items.map(item => item.value));
      for (const variant of variants) {
        if (variants.length > 1) await page.locator('#variant').selectOption(variant);
        assert.ok(parseInt(await value('#metric-count'), 10) > 0, `${id} ${variant}`);
      }
    }

    await switchTab('survey');
    assert.match(await value('#scope'), /2007–2023 · 171개 경제권 · 7개 지표/);
    assert.match(await value('#metric-count'), /139/);
    assert.match(await value('#metric-median'), /^2\.9/);
    assert.match(await value('#compare-table'), /2023\s+3\.8\s+3\.9/);
    await page.locator('#variant').selectOption('WB_LPI_RK');
    assert.match(await value('#compare-table'), /2023\s+17\s+13/);
    await page.locator('#variant').selectOption('WB_LPI_SC_LB');
    assert.notEqual(await page.locator('#year').inputValue(), '2023');

    await switchTab('sources');
    const full = page.waitForEvent('download');
    await page.locator('[data-dataset="survey"]').click();
    const raw = await full;
    assert.equal(raw.suggestedFilename(), 'WB_LPI_World_Bank.csv');
    const csv = await fs.readFile(await raw.path(), 'utf8');
    assert.match(csv, /^\ufeff"AGE","AGG_METHOD"/);
    assert.equal(csv.split('\r\n').length, 32305);

    await page.setViewportSize({width: 390, height: 844});
    await switchTab('tracking');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert.deepEqual(errors, []);
    console.log('Dashboard verified with the full snapshots: tracking, survey, all 21 tracking indicators, CSV, search and mobile.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });

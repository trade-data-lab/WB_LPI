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
    const mapCount = label => page.waitForFunction(text => document.getElementById('map-coverage').textContent === text, label);
    const switchTab = async tab => {
      const link = `[data-tab="${tab}"]`;
      await page.locator(link).click();
      await page.locator(`${link}[aria-current="page"]`).waitFor({state: 'visible'});
      if (tab === 'sources') await page.locator('#sources').waitFor({state: 'visible'});
      else await waitForData();
    };

    const base = process.argv[2] || 'http://127.0.0.1:8765/';
    await page.goto(base);
    await waitForData();
    assert.equal((await value('.brand')).trim(), 'WB LPI');
    assert.equal(await value('.hero h1'), '[WORLD BANK] Logistics Performance Index');
    assert.equal(await page.title(), '[WORLD BANK] Logistics Performance Index');
    const headlineSize = await page.locator('.hero h1').evaluate(heading => (
      parseFloat(getComputedStyle(heading).fontSize) / parseFloat(getComputedStyle(document.documentElement).fontSize)
    ));
    assert.ok(headlineSize < 3.5, 'The desktop title fits below the previous font-size cap');
    assert.equal(await page.locator('#survey-question-table').isVisible(), false);
    assert.match(await value('#scope'), /2023–2024 · 224개 경제권 · 21개 지표/);
    assert.match(await value('#metric-count'), /163/);
    assert.match(await value('#metric-median'), /^4\.4/);
    assert.match(await value('#compare-table'), /2024\s+4\.1\s+5\.6/);
    assert.match(await value('#change-caption'), /공통 162개 경제권/);
    await mapCount('지도 표시 163 / 163개 경제권');
    const canvas = page.locator('#world-map');
    const mapBox = await canvas.boundingBox();
    const india = {x: mapBox.width * .6993, y: mapBox.height * .3606};
    await canvas.hover({position: india});
    assert.match(await value('#map-tooltip'), /IND/);
    await canvas.click({position: india});
    assert.equal(await page.locator('#country-a').inputValue(), 'IND');
    await page.locator('#country-a').selectOption('KOR');
    await page.locator('#map-changes').click();
    await mapCount('지도 표시 162 / 162개 경제권');
    assert.match(await value('#map-indicator'), /2023→2024년/);
    assert.match(await value('#map-selection'), /KOR\).*[-−]0\.3 일/);
    await page.locator('#map-observations').click();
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
    await mapCount('지도 표시 139 / 139개 경제권');
    assert.match(await page.locator('#survey-questionnaires a').first().getAttribute('href'), /LPI-2022-Survey\.pdf$/);
    assert.match(await page.locator('#survey-questionnaires a').nth(1).getAttribute('href'), /LPI-2018-Questionnaire\.pdf$/);
    const questions = page.locator('#survey-question-table tbody tr');
    assert.deepEqual(await questions.locator('th[scope="row"]').allTextContents(), ['4번', '5번', '6번', '7번', '8번', '9번']);
    assert.deepEqual(await questions.locator('code').allTextContents(), ['LPI_CTMS', 'LPI_INF', 'LPI_IS', 'LPI_LOG', 'LPI_TRC', 'LPI_TML']);
    assert.deepEqual(await page.locator('#survey-question-table thead th').allTextContents(), ['문항', 'LPI 지표', '질문 요약', '1점', '2점', '3점', '4점', '5점']);
    const quality = ['매우 낮음', '낮음', '보통', '높음', '매우 높음'];
    const ease = ['매우 어려움', '어려움', '보통', '쉬움', '매우 쉬움'];
    const frequency = ['거의 없음', '드묾', '가끔', '자주', '거의 항상'];
    for (const [row, expected] of [quality, quality, ease, quality, quality, frequency].entries()) {
      assert.deepEqual(await questions.nth(row).locator('td:nth-child(n+4)').allTextContents(), expected);
    }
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
    await switchTab('survey');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert.equal(await page.locator('.questionnaire-table-wrap').evaluate(node => node.scrollWidth > node.clientWidth), true);
    await switchTab('tracking');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert.deepEqual(errors, []);

    const recovery = await browser.newPage();
    let viewTemporarilyUnavailable = true;
    let rawAttempts = 0;
    await recovery.route('**/data/WB_LPI.json', route => {
      rawAttempts++;
      return route.fulfill({status: 503, body: 'Raw file unavailable'});
    });
    await recovery.route('**/data/WB_LPI-view.json', route => viewTemporarilyUnavailable
      ? route.fulfill({status: 503, body: 'Explorer file temporarily unavailable'})
      : route.continue());
    await recovery.goto(new URL('#survey', base).href);
    await recovery.locator('#retry-data').waitFor({state: 'visible'});
    assert.equal(await recovery.locator('#survey-questionnaires').isVisible(), true);
    assert.equal(await recovery.locator('#survey-question-table').isVisible(), true);
    viewTemporarilyUnavailable = false;
    await recovery.locator('#retry-data').click();
    await recovery.locator('#controls-and-results').waitFor({state: 'visible', timeout: 10000});
    assert.match(await recovery.locator('#metric-count').innerText(), /139/);
    assert.equal(rawAttempts, 1);
    console.log('Dashboard verified: world maps and changes, selection, all 21 tracking indicators, survey deep link and retry, questionnaires, CSV, search and mobile.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });

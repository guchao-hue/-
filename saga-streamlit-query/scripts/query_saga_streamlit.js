const { chromium } = require('playwright');

function readArg(name, fallback = '') {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

async function main() {
  const prompt = readArg('--prompt');
  if (!prompt) {
    throw new Error('Missing --prompt');
  }

  const dateRange = readArg('--date-range', '');
  const url = process.env.SAGA_QUERY_URL || 'http://172.26.147.192:8501';
  const username = process.env.SAGA_QUERY_USERNAME || 'muffin';
  const password = process.env.SAGA_QUERY_PASSWORD || 'saga2026';
  const waitMs = Number(readArg('--wait-ms', '90000'));

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1400 } });

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    await page.locator('input[aria-label="Username"]').fill(username);
    await page.locator('input[aria-label="Password"]').fill(password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000);

    if (dateRange) {
      const dateInput = page.locator('input[aria-label="Select a date range."]');
      await dateInput.fill(dateRange);
      await dateInput.press('Enter');
      await page.waitForTimeout(1500);
    }

    const textarea = page.locator('textarea[aria-label="输入你的查询需求..."]');
    await textarea.fill(prompt);
    await page.getByLabel('Send message').click();

    await page.waitForTimeout(waitMs);

    const tables = await page.locator('table').evaluateAll((els) =>
      els.map((table) => {
        const rows = Array.from(table.querySelectorAll('tr'));
        return rows.map((row) =>
          Array.from(row.querySelectorAll('th,td')).map((cell) => cell.innerText)
        );
      })
    );

    const bodyText = await page.locator('body').innerText();
    const lines = bodyText.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    const tail = lines.slice(-20);

    console.log(JSON.stringify({
      prompt,
      date_range: dateRange || null,
      tables,
      tail_text: tail,
    }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err.stack || String(err));
  process.exit(1);
});

const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false }); // set true if you want headless
  const page = await browser.newPage();

  console.log("=== Test: Game page - open Java card and answer question ===");

  // Go to home page
  await page.goto('https://tutvumisbingo.ita.voco.ee/#/', { waitUntil: 'networkidle2' });

  // Click the “Mängi” button
  await page.waitForSelector('button', { timeout: 10000 });
  const buttons = await page.$$('button');
  let playButton = null;
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent.trim(), btn);
    if (text.toLowerCase().includes('mängi')) {
      playButton = btn;
      break;
    }
  }

  if (!playButton) {
    console.log("❌ 'Mängi' button not found");
    await browser.close();
    return;
  }

  await playButton.click();
  console.log("✅ Clicked 'Mängi' button");

  // Wait for /game page to load
  await page.waitForFunction(() => window.location.hash.includes('#/game'), { timeout: 10000 });
  console.log("✅ Game page loaded");

  // Locate the Java cell
  await page.waitForSelector('button[data-testid="cell-java"]', { timeout: 10000 });
  const javaCell = await page.$('button[data-testid="cell-java"]');
  if (!javaCell) {
    console.log("❌ Java cell not found");
    await browser.close();
    return;
  }

  // Click the Java cell
  await javaCell.click();
  console.log("✅ Clicked Java cell");

  // Wait for question modal
  const modalSelectors = [
    'div[role="dialog"]',
    '[data-testid*="question"]',
    '.question',
    '.dialog-content'
  ];

  let modalFound = false;
  for (const sel of modalSelectors) {
    try {
      await page.waitForSelector(sel, { visible: true, timeout: 15000 });
      modalFound = true;
      console.log(`✅ Modal detected with selector: ${sel}`);
      break;
    } catch {}
  }
  if (!modalFound) console.log("⚠️ Modal not detected");

  // Wait for first answer button
  const answerSelectors = [
    'button[data-testid^="answer-"]',
    'button:has-text("tsükkel")',
    'button:has-text("While")'
  ];

  let answerButton = null;
  for (const sel of answerSelectors) {
    try {
      answerButton = await page.$(sel);
      if (answerButton) break;
    } catch {}
  }

  if (!answerButton) {
    console.log("❌ Answer button not found");
  } else {
    await answerButton.click();
    console.log("✅ Clicked answer button");
  }

  // Optional delay to see result
  await new Promise(resolve => setTimeout(resolve, 3000));


  await browser.close();
})();

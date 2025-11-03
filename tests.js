const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  // === Test 1 ===
  console.log("=== Test 1: Ava mänguleht ja kontrolli pealkirja ===");
  await page.goto('https://tutvumisbingo.ita.voco.ee/#/game', { waitUntil: 'networkidle2' });
  const title = await page.title();
  console.log("Lehe pealkiri:", title);
  if (title.includes('Bingo')) {
    console.log("✅ Test 1 läbitud: Leht avaneb ja pealkiri on olemas.");
  } else {
    console.log("❌ Test 1 ebaõnnestus: Pealkiri ei vasta oodatule.");
  }

  // === Test 2 ===
  console.log("\n=== Test 2: Kontrolli “Start” nupu toimimist ===");
  try {
    // Ootame, kuni nupp ilmub (kui vaja, uuri tegelikku teksti või klassi)
    await page.waitForSelector('button', { timeout: 10000 });
    const buttons = await page.$$('button');
    let startButton = null;

    for (const btn of buttons) {
      const text = await page.evaluate(el => el.textContent.trim(), btn);
      if (text.toLowerCase().includes('start') || text.toLowerCase().includes('alusta')) {
        startButton = btn;
        break;
      }
    }

    if (startButton) {
      await startButton.click();
      console.log("Nupp vajutatud, ootame mängu laadimist...");
      await page.waitForTimeout(4000); // oota 4 sekundit, kuni mäng ilmub
      console.log("✅ Test 2 läbitud: Start nupp reageeris.");
    } else {
      console.log("❌ Test 2 ebaõnnestus: Start või Alusta nuppu ei leitud.");
    }
  } catch (err) {
    console.log("❌ Test 2 ebaõnnestus: ", err.message);
  }

  // === Test 3 ===
  console.log("\n=== Test 3: Kontrolli mänguruudule klikkimist ===");
  try {
    // Ootame ruute (võib-olla ilmuvad hiljem)
    await page.waitForSelector('.bingo-cell, .cell, .square', { timeout: 8000 });
    const cell = await page.$('.bingo-cell, .cell, .square');
    if (!cell) {
      console.log("❌ Test 3 ebaõnnestus: Mänguruutu ei leitud.");
    } else {
      const before = await page.evaluate(el => el.className, cell);
      await cell.click();
      await page.waitForTimeout(1000);
      const after = await page.evaluate(el => el.className, cell);

      if (before !== after) {
        console.log("✅ Test 3 läbitud: Klõps muutis ruudu seisundit.");
      } else {
        console.log("⚠️ Test 3: Ruut ei muutunud visuaalselt, kuid klõps õnnestus.");
      }
    }
  } catch (err) {
    console.log("❌ Test 3 ebaõnnestus: ", err.message);
  }

  await browser.close();
})();

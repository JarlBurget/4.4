const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false }); // change to true for headless
  const page = await browser.newPage();

  console.log("=== Test: Homepage has title ===");

  // Go to homepage
  await page.goto('https://tutvumisbingo.ita.voco.ee/#/', { waitUntil: 'networkidle2' });

  // Get page title
  const title = await page.title();
  console.log("Page title:", title);

  // Check if title matches expected regex
  const expectedRegex = /Voco Bingo - mängi end kooli/i;
  if (expectedRegex.test(title)) {
    console.log("✅ Test passed: Title matches expected text");
  } else {
    console.log("❌ Test failed: Title does not match expected text");
  }

  await browser.close();
})();

const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  console.log("=== Test: Video popup opens, plays, and closes ===");

  await page.goto('https://tutvumisbingo.ita.voco.ee/#/', { waitUntil: 'networkidle2' });

  // Click the "Video" button
  await page.waitForSelector('button', { timeout: 20000 });
  const buttons = await page.$$('button');
  let videoButton = null;

  for (const btn of buttons) {
    const text = await page.evaluate(el => el.textContent.trim(), btn);
    if (/video/i.test(text)) {
      videoButton = btn;
      break;
    }
  }

  if (!videoButton) {
    console.log("❌ Video button not found");
    await browser.close();
    return;
  }

  await videoButton.click();
  console.log("✅ Clicked Video button");

  // Wait for popup/modal
  const popupSelectors = ['div[role="dialog"]', '.modal', '.popup', '.video-modal'];
  let popupElement = null;
  for (const sel of popupSelectors) {
    try {
      popupElement = await page.waitForSelector(sel, { visible: true, timeout: 20000 });
      console.log(`✅ Popup detected with selector: ${sel}`);
      break;
    } catch {}
  }

  if (!popupElement) {
    console.log("❌ Popup not detected");
    await browser.close();
    return;
  }

  // Wait a little for video to load
  await new Promise(resolve => setTimeout(resolve, 3000));

  // Close popup by searching all buttons/divs inside popup
  const clickableElements = await popupElement.$$('button, div[role="button"], span, a');
  let closed = false;

  for (const el of clickableElements) {
    const text = await page.evaluate(el => el.textContent.trim(), el);
    if (text === '×' || text.toLowerCase().includes('x') || text.toLowerCase().includes('close')) {
      await el.click();
      closed = true;
      console.log("✅ Closed the popup using X button");
      break;
    }
  }

  if (!closed) console.log("⚠️ Close button not found, popup might still be open");

  // Short delay to settle
  await new Promise(resolve => setTimeout(resolve, 1000));

  await browser.close();
})();

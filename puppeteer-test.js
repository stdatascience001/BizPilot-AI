import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  
  // Set up console logging
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  console.log('Navigating to http://localhost:5173/# ...');
  try {
    // wait for domcontentloaded instead of networkidle0 because websockets might keep network busy
    await page.goto('http://localhost:5173/#', { waitUntil: 'domcontentloaded', timeout: 10000 });
  } catch (e) {
    console.log('Navigation error/timeout:', e.message);
  }

  // wait a bit for react to render and data to fetch
  await new Promise(r => setTimeout(r, 3000));

  // Take a full page screenshot
  await page.screenshot({ path: 'screenshot_full.png', fullPage: true });
  console.log('Full screenshot saved to screenshot_full.png');
  
  await browser.close();
})();

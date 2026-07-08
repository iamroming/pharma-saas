const puppeteer = require('puppeteer-core');
const path = require('path');

const SCREENSHOT_DIR = path.join(__dirname, '..', 'screenshots');
const BASE_URL = 'http://localhost:5173';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function takeScreenshots() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();

    // Screenshot 1: Landing page - hero
    console.log('Taking landing page screenshot...');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 30000 });
    await delay(3000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01-landing-page-top.png'),
      fullPage: false
    });
    console.log('  -> 01-landing-page-top.png saved');

    // Screenshot 2: Landing page scrolled to features
    await page.evaluate(() => {
      const el = document.getElementById('features');
      if (el) el.scrollIntoView({ behavior: 'instant' });
    });
    await delay(1000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02-landing-features.png'),
      fullPage: false
    });
    console.log('  -> 02-landing-features.png saved');

    // Screenshot 3: Landing page scrolled to pricing
    await page.evaluate(() => {
      const el = document.getElementById('pricing');
      if (el) el.scrollIntoView({ behavior: 'instant' });
    });
    await delay(1000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03-landing-pricing.png'),
      fullPage: false
    });
    console.log('  -> 03-landing-pricing.png saved');

    // Screenshot 4: Landing page scrolled to testimonials
    await page.evaluate(() => {
      const el = document.getElementById('testimonials');
      if (el) el.scrollIntoView({ behavior: 'instant' });
    });
    await delay(1000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04-landing-testimonials.png'),
      fullPage: false
    });
    console.log('  -> 04-landing-testimonials.png saved');

    // Screenshot 5: Landing page - FAQ
    await page.evaluate(() => {
      const el = document.getElementById('faq');
      if (el) el.scrollIntoView({ behavior: 'instant' });
    });
    await delay(1000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05-landing-faq.png'),
      fullPage: false
    });
    console.log('  -> 05-landing-faq.png saved');

    // Screenshot 6: Login page
    console.log('Taking login page screenshot...');
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle2', timeout: 30000 });
    await delay(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '06-login-page.png'),
      fullPage: false
    });
    console.log('  -> 06-login-page.png saved');

    // Screenshot 7: Register page
    console.log('Taking register page screenshot...');
    await page.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle2', timeout: 30000 });
    await delay(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '07-register-page.png'),
      fullPage: false
    });
    console.log('  -> 07-register-page.png saved');

    // Screenshot 8: Landing page - full page
    console.log('Taking full landing page screenshot...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 30000 });
    await delay(2000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '08-landing-full.png'),
      fullPage: true
    });
    console.log('  -> 08-landing-full.png saved');

    // Screenshot 9: Dark mode landing
    console.log('Taking dark mode screenshots...');
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await delay(3000);
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
      localStorage.setItem('medcount-theme', 'dark');
    });
    await delay(500);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
    await delay(3000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '09-landing-dark-mode.png'),
      fullPage: false
    });
    console.log('  -> 09-landing-dark-mode.png saved');

    // Screenshot 10: Role Select page
    await page.goto(`${BASE_URL}/role-select`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await delay(3000);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '10-role-select.png'),
      fullPage: false
    });
    console.log('  -> 10-role-select.png saved');

    console.log('\nAll screenshots saved to:', SCREENSHOT_DIR);
  } catch (err) {
    console.error('Error:', err.message);
    throw err;
  } finally {
    await browser.close();
  }
}

takeScreenshots().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});

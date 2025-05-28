const puppeteer = require('puppeteer');
const fs = require('fs');

const takeScreenshots = async (url, slug, browser = null) => {
  let localBrowser = browser;
  let closeBrowser = false;

  if (!localBrowser) {
    localBrowser = await puppeteer.launch({
      executablePath: puppeteer.executablePath(),
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    closeBrowser = true;
  }

  const page = await localBrowser.newPage();

  await page.setViewport({ width: 1280, height: 800 });
  const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
  await page.goto(formattedUrl, { waitUntil: 'networkidle2' });
  const desktopPath = `./screenshots/${slug}-desktop.png`;
  await page.screenshot({ path: desktopPath });

  await page.close();

  if (closeBrowser) {
    await localBrowser.close();
  }

  return { desktopPath };
};

module.exports = { takeScreenshots };

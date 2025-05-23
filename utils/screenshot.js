const puppeteer = require('puppeteer');
const fs = require('fs');

const takeScreenshots = async (url, slug) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.setViewport({ width: 1280, height: 800 });
  const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
await page.goto(formattedUrl, { waitUntil: 'networkidle2' });
  const desktopPath = `./screenshots/${slug}-desktop.png`;
  await page.screenshot({ path: desktopPath });

  await page.setViewport({ width: 375, height: 812, isMobile: true });
  const mobilePath = `./screenshots/${slug}-mobile.png`;
  await page.screenshot({ path: mobilePath });

  await browser.close();

  return { desktopPath, mobilePath };
};

module.exports = { takeScreenshots };
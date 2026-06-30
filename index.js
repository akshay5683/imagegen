require('dotenv').config();
const pLimit = require('p-limit');
const { getDomainsWithUrls, updateDomainUrls } = require('./utils/googleSheet');
const { takeScreenshots } = require('./utils/screenshot');
const { uploadToR2 } = require('./utils/r2');
const jobState = require('./utils/jobState');

// Set Puppeteer cache directory to local path
process.env.PUPPETEER_CACHE_DIR = './.cache/puppeteer';

const CONCURRENCY = 5;

const run = async () => {
  const entries = await getDomainsWithUrls();
  jobState.reset(entries.length);

  const browser = await require('puppeteer').launch();
  const limit = pLimit(CONCURRENCY);

  await Promise.all(entries.map(({ domain, row }) => limit(async () => {
    await jobState.waitIfPaused();
    const slug = domain.replace(/\W/g, '-');
    try {
      const { desktopBuffer } = await takeScreenshots(domain, slug, browser);
      const desktopURL = await uploadToR2(desktopBuffer, `screenshots/${slug}-desktop.png`);

      console.log(`${domain} uploaded:\nDesktop: ${desktopURL}`);

      try {
        await updateDomainUrls(row, desktopURL);
      } catch (updateError) {
        jobState.logError(domain, `Sheet update failed: ${updateError.message}`);
      }
      jobState.recordSuccess(domain, desktopURL);
    } catch (error) {
      jobState.recordFailure(domain, error.message);
    }
  })));

  await browser.close();
  jobState.finish();
};

module.exports = { run };

require('dotenv').config();
const fs = require('fs');
const { getDomainsWithUrls, updateDomainUrls } = require('./utils/googleSheet');
const { takeScreenshots } = require('./utils/screenshot');
const { uploadToCloudinary } = require('./utils/cloudinary');

// Set Puppeteer cache directory to local path
process.env.PUPPETEER_CACHE_DIR = './.cache/puppeteer';

const run = async () => {
  const domains = await getDomainsWithUrls();
  const browser = await require('puppeteer').launch();

  for (const domain of domains) {
    const slug = domain.replace(/\W/g, '-');
    try {
      const { desktopPath } = await takeScreenshots(domain, slug, browser);
      const desktopURL = await uploadToCloudinary(desktopPath, 'screenshots');

      console.log(`${domain} uploaded:\nDesktop: ${desktopURL}`);

      try {
        await updateDomainUrls(domain, desktopURL);
      } catch (updateError) {
        console.error(`Failed to update desktop URL for ${domain}:`, updateError.message);
      }
    } catch (error) {
      console.error(`Error with ${domain}:`, error.message);
    }
  }

  await browser.close();
};

module.exports = { run };

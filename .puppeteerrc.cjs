const { join } = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  // Ensure Chrome is downloaded (default skipDownload: false)
  chrome: {
    skipDownload: false,
  },
  // Set cache directory to local project path
  cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
};

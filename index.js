require('dotenv').config();
const fs = require('fs');
const { getDomains, updateDomainUrls } = require('./utils/googleSheet');
const { takeScreenshots } = require('./utils/screenshot');
const { uploadToCloudinary } = require('./utils/cloudinary');

const run = async () => {
  const domains = await getDomains();

  for (const domain of domains) {
    const slug = domain.replace(/\W/g, '-');
    try {
      const { desktopPath } = await takeScreenshots(domain, slug);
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
};

run();

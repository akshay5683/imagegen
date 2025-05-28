const { google } = require('googleapis');

const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_JSON,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const getDomains = async () => {
  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A2:A1000',
  });

  if (!res.data.values) {
    console.error("❌ No data found in the specified range.");
    return [];
  }

  return res.data.values.flat();
};

const getDomainsWithUrls = async () => {
  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A2:B1000',
  });

  if (!res.data.values) {
    console.error("❌ No data found in the specified range.");
    return [];
  }

  // Filter domains where column B (index 1) is empty or missing
  const filtered = res.data.values.filter(row => !row[1] || row[1].trim() === '');

  // Return only the domains (column A, index 0)
  return filtered.map(row => row[0]);
};

const updateDomainUrls = async (domain, desktopUrl) => {
  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  // Get all domains to find the row index
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: 'Sheet1!A2:A1000',
  });

  if (!res.data.values) {
    console.error("❌ No data found in the specified range.");
    return;
  }

  const domains = res.data.values.flat();
  const rowIndex = domains.findIndex(d => d === domain);

  if (rowIndex === -1) {
    console.error(`❌ Domain ${domain} not found in the sheet.`);
    return;
  }

  // Rows start at 1, and we started at row 2, so add 2 to index to get actual row number
  const actualRow = rowIndex + 2;

  // Update column B (2) in the found row
  const updateRange = `Sheet1!B${actualRow}`;
  const values = [[desktopUrl]];

  await sheets.spreadsheets.values.update({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: updateRange,
    valueInputOption: 'RAW',
    requestBody: {
      values,
    },
  });

  console.log(`✅ Updated desktop URL for domain ${domain} in row ${actualRow}`);
};

module.exports = { getDomains, getDomainsWithUrls, updateDomainUrls };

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
    range: 'Sheet1!A2:A',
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
    range: 'Sheet1!A2:B',
  });

  if (!res.data.values) {
    console.error("❌ No data found in the specified range.");
    return [];
  }

  // Row index in the sheet starts at 2 (row 1 is the header)
  return res.data.values
    .map((row, i) => ({ domain: row[0], url: row[1], row: i + 2 }))
    .filter(({ url }) => !url || url.trim() === '');
};

const updateDomainUrls = async (row, desktopUrl) => {
  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  await sheets.spreadsheets.values.update({
    spreadsheetId: process.env.GOOGLE_SHEET_ID,
    range: `Sheet1!B${row}`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[desktopUrl]],
    },
  });

  console.log(`✅ Updated desktop URL in row ${row}`);
};

module.exports = { getDomains, getDomainsWithUrls, updateDomainUrls };

const express = require('express');
const path = require('path');
const { run } = require('./index');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/start', async (req, res) => {
  try {
    await run();
    res.json({ status: 'success', message: 'Image generation started and completed.' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

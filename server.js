const express = require('express');
const path = require('path');
const { run } = require('./index');
const jobState = require('./utils/jobState');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/start', (req, res) => {
  const { status } = jobState.getState();
  if (status === 'running' || status === 'paused') {
    return res.status(409).json({ status: 'error', message: 'A job is already in progress.' });
  }

  run().catch((error) => {
    console.error('Job failed:', error.message);
  });

  res.json({ status: 'started', message: 'Image generation started.' });
});

app.get('/status', (req, res) => {
  res.json(jobState.getState());
});

app.post('/pause', (req, res) => {
  jobState.pause();
  res.json(jobState.getState());
});

app.post('/resume', (req, res) => {
  jobState.resume();
  res.json(jobState.getState());
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

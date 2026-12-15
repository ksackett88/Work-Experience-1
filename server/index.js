const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_FILL_TIME_MS = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

function isSpam({ subject, loadedAt, submittedAt }) {
  // People can't see the subject field, so only a bot would fill it in.
  if (subject) {
    return true;
  }

  // If either time is missing this is NaN, which counts as spam too.
  const fillTime = submittedAt - loadedAt;
  return !(fillTime >= MIN_FILL_TIME_MS);
}

app.post('/contact', (req, res) => {
  // Send bots the normal success response so they don't know they were caught.
  if (isSpam(req.body)) {
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});

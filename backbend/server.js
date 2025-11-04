const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const path = require('path');
const db = require('./store');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

function nowISO() {
  return new Date().toISOString();
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: nowISO() });
});

app.get('/api/track', async (req, res) => {
  const items = await db.getAll();
  res.json(items);
});

app.post('/api/track', async (req, res) => {
  const { trackingNumber, origin, destination, service } = req.body || {};
  if (!trackingNumber) return res.status(400).json({ error: 'trackingNumber required' });
  const id = trackingNumber;
  const exists = await db.get(id);
  if (exists) return res.status(409).json({ error: 'tracking already exists' });
  const item = {
    id,
    trackingNumber,
    origin: origin || '',
    destination: destination || '',
    service: service || 'Standard',
    status: 'Label Created',
    eta: null,
    events: [
      { time: nowISO(), text: 'Label Created', code: 'LABEL' }
    ],
    createdAt: nowISO(),
    updatedAt: nowISO()
  };
  await db.set(id, item);
  res.status(201).json(item);
});

app.get('/api/track/:id', async (req, res) => {
  const id = req.params.id;
  const item = await db.get(id);
  if (!item) return res.status(404).json({ error: 'not found' });
  res.json(item);
});

app.patch('/api/track/:id', async (req, res) => {
  const id = req.params.id;
  const item = await db.get(id);
  if (!item) return res.status(404).json({ error: 'not found' });
  const { status, eta } = req.body || {};
  if (status) item.status = status;
  if (eta) item.eta = eta;
  item.updatedAt = nowISO();
  await db.set(id, item);
  res.json(item);
});

app.post('/api/track/:id/events', async (req, res) => {
  const id = req.params.id;
  const item = await db.get(id);
  if (!item) return res.status(404).json({ error: 'not found' });
  const { text, code, time } = req.body || {};
  if (!text) return res.status(400).json({ error: 'text required' });
  const ev = { time: time || nowISO(), text, code: code || 'INFO' };
  item.events.push(ev);
  item.status = text;
  item.updatedAt = nowISO();
  await db.set(id, item);
  res.status(201).json(ev);
});

app.delete('/api/track/:id', async (req, res) => {
  const id = req.params.id;
  const ok = await db.del(id);
  if (!ok) return res.status(404).json({ error: 'not found' });
  res.json({ ok: true });
});

app.use('/api/files', express.static(path.join(__dirname, 'data')));

app.listen(PORT, () => {
  console.log(`Ship24 backend listening on http://localhost:${PORT}`);
});

import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGE_POINTS, normalizeDomain, summarizeEvents } from './intent.js';
import { Campaign, Event } from './models.js';

export const app = express();
app.use(express.json({ limit: '32kb' }));

app.get('/api/dashboard', async (req, res) => {
  const days = Number(req.query.days ?? 7);
  if (![7, 30].includes(days)) return res.status(400).json({ error: 'Choose 7 or 30 days.' });

  const now = new Date();
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - days + 1);
  const events = await Event.find({ occurredAt: { $gte: start, $lte: now } }).lean();
  res.json(summarizeEvents(events, days, now));
});

app.post('/api/events', async (req, res) => {
  const { eventId, page } = req.body ?? {};
  const domain = normalizeDomain(req.body?.domain);
  if (!domain || typeof eventId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(eventId)
      || typeof page !== 'string' || !Object.hasOwn(PAGE_POINTS, page)) {
    return res.status(400).json({ error: 'Provide a valid event ID, company domain, and page.' });
  }

  try {
    const result = await Event.updateOne(
      { eventId },
      { $setOnInsert: { eventId, domain, page, occurredAt: new Date() } },
      { upsert: true },
    );
    res.status(result.upsertedCount ? 201 : 200).json({ recorded: Boolean(result.upsertedCount) });
  } catch (error) {
    if (error.code !== 11000) throw error;
    res.json({ recorded: false });
  }
});

app.get('/api/campaigns', async (_req, res) => {
  res.json(await Campaign.find().sort({ createdAt: -1 }).lean());
});

app.post('/api/campaigns', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const domains = req.body?.domains;
  if (!name || name.length > 80 || !Array.isArray(domains) || !domains.length || domains.length > 50) {
    return res.status(400).json({ error: 'Provide a campaign name and select 1 to 50 accounts.' });
  }
  const uniqueDomains = [...new Set(domains.map(normalizeDomain))];
  if (uniqueDomains.includes(null)) {
    return res.status(400).json({ error: 'One or more company domains are invalid.' });
  }
  const existing = await Event.distinct('domain', { domain: { $in: uniqueDomains } });
  if (existing.length !== uniqueDomains.length) {
    return res.status(400).json({ error: 'Choose accounts with recorded activity.' });
  }
  res.status(201).json(await Campaign.create({ name, domains: uniqueDomains }));
});

app.patch('/api/campaigns/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (!mongoose.isObjectIdOrHexString(id) || !['active', 'completed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid campaign or status.' });
  }
  const previous = status === 'active' ? 'planned' : 'active';
  const campaign = await Campaign.findOneAndUpdate(
    { _id: id, status: previous },
    { status },
    { returnDocument: 'after', runValidators: true },
  );
  if (campaign) return res.json(campaign);
  const existing = await Campaign.findById(id);
  if (!existing) return res.status(404).json({ error: 'Campaign not found.' });
  if (existing.status === status) return res.json(existing);
  return res.status(409).json({ error: 'Campaign status has changed. Refresh and try again.' });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(dist)) app.use(express.static(dist));

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ error: 'Invalid or oversized JSON request.' });
  }
  console.error(error.name, error.code ?? '');
  res.status(500).json({ error: 'MarketPulse could not complete this request.' });
});

import mongoose from 'mongoose';
import { connectDatabase, Event } from './models.js';

const sampleAccounts = {
  'formant.example': ['/pricing', '/demo', '/pricing', '/case-studies', '/docs', '/demo'],
  'northline.example': ['/pricing', '/demo', '/docs', '/pricing', '/case-studies'],
  'tideline.example': ['/docs', '/pricing', '/case-studies', '/pricing'],
  'vesper.example': ['/case-studies', '/pricing', '/docs', '/docs'],
  'kindred.example': ['/docs', '/', '/case-studies'],
  'cinder.example': ['/', '/docs', '/'],
};

try {
  await connectDatabase();
  const operations = Object.entries(sampleAccounts).flatMap(([domain, pages], accountIndex) =>
    pages.map((page, pageIndex) => {
      const occurredAt = new Date(Date.now() - ((accountIndex + pageIndex) % 6) * 86_400_000 - pageIndex * 60_000);
      const eventId = `marketpulse-demo-${accountIndex}-${pageIndex}`;
      return { updateOne: {
        filter: { eventId },
        update: { $setOnInsert: { eventId, domain, page, occurredAt } },
        upsert: true,
      } };
    }),
  );
  const result = await Event.bulkWrite(operations);
  console.log(`Added ${result.upsertedCount} fictional events.`);
} finally {
  await mongoose.disconnect();
}

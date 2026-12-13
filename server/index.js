import { app } from './app.js';
import { connectDatabase } from './models.js';

try {
  await connectDatabase();
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '127.0.0.1', () => console.log(`MarketPulse API: http://localhost:${port}`));
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.name}. Check MONGODB_URI and start MongoDB.`);
  process.exitCode = 1;
}

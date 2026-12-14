# MarketPulse

MarketPulse is a MERN sales-intent dashboard. Record fictional ERP-site visits, rank companies by activity, and save prospects to a campaign. MongoDB persists visits and campaign status. Campaign actions are simulated.

## 1. Prepare the machine

Use Node.js 22.12 or later, npm, and a modern desktop browser on Windows, macOS, or Linux. Use a local MongoDB Community Server or Docker with a local engine. Download the tools and the repository while connected, or transfer their installers and a copy of the source for your target OS and CPU.

```bash
git clone https://github.com/void-pr/MarketPulse.git
cd MarketPulse
node --version
npm --version
npm ci --no-audit --no-fund
```

Run every command from the repository root. With a native MongoDB installation, start the MongoDB service on port 27017. For Docker, run these commands once while connected:

```bash
docker pull mongo:8.0
docker run --pull=never -d --name marketpulse-mongo -p 127.0.0.1:27017:27017 -v marketpulse-data:/data/db mongo:8.0
docker exec marketpulse-mongo mongosh --quiet --eval "db.adminCommand({ping:1})"
```

Wait for `ok: 1` before continuing. To bring an existing container back up, use `docker start marketpulse-mongo`. Use either the native service or the container on port 27017.

## 2. Configure, seed, and build

The defaults work with local MongoDB on port 27017 and the app on port 3000. If either address differs, copy `.env.example` to `.env` and edit it in a text editor.

| Variable | Default | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/marketpulse` | Database used by the server and seed script |
| `PORT` | `3000` | Express HTTP port |

```bash
npm run seed
npm run build
npm test
```

The seed should report **25 fictional events** on a fresh database. Running it again inserts zero duplicates and preserves the original event timestamps.

## 3. Run and verify

```bash
npm start
```

Open [the dashboard](http://127.0.0.1:3000/) and [the dashboard API](http://127.0.0.1:3000/api/dashboard?days=7). Use your configured port if it differs. Press **Ctrl+C** to stop the app.

1. In the simulator, record a **Request a demo** visit for `harbor.example`. The account should appear with 20 points.
2. Select the company in **Prospect accounts**, save a campaign, then start and complete it from **Campaigns**.
3. Refresh the page. The visit and completed campaign should still appear.

## 4. Run without internet

Complete steps 1–3 on the target machine once, or transfer the source and prepare the dependencies for that machine. After setup, the built frontend, Express API, and MongoDB all run locally. Start MongoDB, then run `npm start` from the project root. The app serves the built frontend from `dist/`.

For a fresh disconnected setup, bring a compatible Node.js installer, the repo, and an npm cache populated on a connected machine with the same OS and CPU. On the connected machine, use `npm ci --cache ./npm-cache --no-audit --no-fund`. Copy that cache and the source, then use `npm ci --offline --cache ./npm-cache --no-audit --no-fund` before building. For Docker, use `docker save -o marketpulse-mongo.tar mongo:8.0` on the connected machine and `docker load -i marketpulse-mongo.tar` on the target before running the container. The image must match the target architecture. Demo data can be recreated with `npm run seed`.

## Development and troubleshooting

- For live frontend editing, run `npm run dev` and `npm run client` in separate terminals and open [the Vite app](http://localhost:5173). Vite proxies `/api` to Express.
- If Express reports a MongoDB connection error, check that the database is running and that `MONGODB_URI` points to it.
- If the API opens but `/` returns 404, run `npm run build` and restart Express. It checks for `dist/` at startup.
- If the demo starts with an empty dashboard, check that the server and seed used the same database. Old sample visits can age out of the 7- and 30-day filters. Use a new demo database in `MONGODB_URI` and seed it, or record a new visit.

## How the project works

| Source | Responsibility |
| --- | --- |
| `client/src/` | React dashboard, visit simulator, and campaign screens |
| `server/app.js` | Express routes, request validation, and campaign transitions |
| `server/models.js` | MongoDB connection, schemas, and unique visit ID |
| `server/intent.js` | UTC activity bucketing and intent scoring |
| `server/seed.js` | Repeatable fictional demo data |

A company can earn 1 point for Home, 3 for Documentation, 5 for Case studies, 10 for Pricing, or 20 for Request a demo. Scores are capped at 100 and shown as Low (0–19), Medium (20–44), or High (45–100).

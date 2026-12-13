# MarketPulse

MarketPulse is a B2B sales-intent dashboard built with MongoDB, Express, React, and Node.js. It uses fictional activity from a simulated ERP website. A user records a visit, sees the visiting company’s intent score, and saves selected prospects to a campaign.

## Run locally

Use Node.js 22.12 or newer and a running MongoDB instance. The default database is `marketpulse` on localhost. Copy `.env.example` to `.env` to override the connection or port.

```bash
npm ci
npm run seed
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). The seed command can run twice without creating duplicate events.

For development, run `npm run dev` and `npm run client` in separate terminals, then open [http://localhost:5173](http://localhost:5173). Vite proxies API calls to Express. Run `npm test` to check the scoring and domain validation rules.

## Interview walkthrough

1. Record a **Request a demo** visit for a fictional company such as `harbor.example`.
2. Explain how React sends the event to Express with a unique ID. MongoDB stores the event once, even if the same ID is submitted again.
3. Show the new company in **Prospect accounts**. Express reads events in the selected UTC date range, groups them by domain, and adds up the page weights.
4. Select a company, save a campaign, then start and complete it from **Campaigns**. Refresh the page to show that MongoDB persisted the activity and campaign.

| Page | Points |
| --- | ---: |
| Home | 1 |
| Product documentation | 3 |
| Case studies | 5 |
| Pricing | 10 |
| Request a demo | 20 |

Each account’s score is capped at 100. Scores below 20 show as Low, 20–44 as Medium, and 45 or higher as High. A score summarizes the activity in the selected time range.

## Code map

| File or directory | Responsibility |
| --- | --- |
| `client/src` | React dashboard, simulator, and campaign screens |
| `server/app.js` | Express routes and request validation |
| `server/models.js` | MongoDB connection and Mongoose schemas |
| `server/intent.js` | Pure JavaScript score and activity summaries |
| `server/seed.js` | Idempotent fictional activity generator |

This is a local, single-workspace MVP. Campaign status is tracked manually and campaign actions send no messages. Company domains are supplied by the simulator, so live visitor identification, account verification, team authentication, and real-time notifications are outside this demo.

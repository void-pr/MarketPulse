# MarketPulse

**B2B Sales Intelligence & Intent Monitoring Platform**

MarketPulse is a full-stack application that helps sales teams identify high-intent business prospects by monitoring simulated website activity, scoring visitor intent, and supporting targeted campaign workflows.

> This is an educational portfolio project built with a realistic product mindset. The initial release uses a fictional ERP website to generate controlled visitor activity; it does not track real third-party visitors.

## Planned technology

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB and Mongoose
- **Authentication:** JWT with role-based authorization
- **Real-time updates:** Socket.IO
- **Testing:** API and integration tests

## Core capabilities

- User authentication and role-based access
- Organizations, team members, and prospect management
- Website activity ingestion from a simulated ERP website
- Configurable intent scoring and prospect prioritization
- Campaign targeting and performance analytics
- Real-time notifications for high-intent activity
- Seed data and documented local setup

## Repository structure

The project is being developed incrementally. The planned structure is:

```text
MarketPulse/
├── client/          # React application
├── server/          # Express API and domain logic
├── simulator/       # Fictional ERP website / activity simulator
├── docs/            # Architecture and development notes
└── README.md
```

## Development workflow

- `main` is the stable branch.
- `develop` is the integration branch.
- Feature branches are created from `develop` and merged through pull requests.
- Each feature should include appropriate validation and tests.

## Status

Initial repository setup. Implementation will proceed in small, reviewable milestones.

See [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) as they are added.

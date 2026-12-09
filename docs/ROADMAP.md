# MarketPulse — Development Roadmap

Work in small increments. A milestone is complete only when its acceptance checks pass and the behavior is documented.

## Milestone 0 — Repository foundation
- [x] Create public GitHub repository
- [x] Add project overview and ignore rules
- [x] Create `develop` integration branch
- [x] Record architecture and roadmap
- [ ] Create local workspace and verify Node/npm/Git versions

## Milestone 1 — Application skeleton
- [ ] Initialize React + Vite client
- [ ] Initialize Express server
- [ ] Add environment configuration and health endpoint
- [ ] Add formatting, linting, and test scripts
- [ ] Add basic CI checks

## Milestone 2 — Data model and authentication
- [ ] Define organization and user models
- [ ] Implement password hashing and login/register
- [ ] Add JWT authentication middleware
- [ ] Add role-based authorization
- [ ] Test tenant boundaries

## Milestone 3 — Prospects and activity ingestion
- [ ] Define prospect and activity models
- [ ] Build validated activity ingestion endpoint
- [ ] Build fictional ERP simulator
- [ ] Associate simulated sessions with demo prospects

## Milestone 4 — Intent scoring
- [ ] Document event weights and scoring rules
- [ ] Implement scoring service
- [ ] Add duplicate-event safeguards
- [ ] Test score calculations and updates

## Milestone 5 — Sales workspace
- [ ] Build dashboard and prospect list
- [ ] Add prospect detail and activity timeline
- [ ] Add filtering, sorting, and pagination
- [ ] Add role-aware navigation

## Milestone 6 — Campaigns and analytics
- [ ] Define campaign and membership models
- [ ] Implement rule-based audience targeting
- [ ] Add campaign metrics and visual summaries

## Milestone 7 — Real-time notifications
- [ ] Add authenticated Socket.IO connection
- [ ] Scope rooms by organization and permissions
- [ ] Notify on high-intent activity
- [ ] Test unauthorized room access

## Milestone 8 — Quality and delivery
- [ ] Add integration and end-to-end coverage
- [ ] Add seed/demo data
- [ ] Document setup, architecture, API, and trade-offs
- [ ] Verify clean install and production build
- [ ] Prepare an interview walkthrough

## Working agreement

- `main`: stable, reviewed work.
- `develop`: integration target.
- `feature/<short-name>`: one focused unit of work.
- Use pull requests into `develop`; promote tested milestones to `main`.
- Do not commit real credentials, database URLs, or personal data.

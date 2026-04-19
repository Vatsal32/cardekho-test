# Car Recommendation Engine

Used-car recommendation app built with:
- `recommendation-api`: NestJS + TypeORM + PostgreSQL
- `recommendation-ui`: React + Vite + Tailwind CSS

The app collects a few lifestyle answers, turns them into structured filters, and ranks cars from the seeded CarDekho dataset using a weighted recommendation engine.

## What It Does

- Seeds PostgreSQL from the CarDekho CSV on first boot only
- Adds synthetic data like safety ratings and review snippets for recommendation scoring
- Exposes a recommendation API with Swagger docs
- Lets users answer a guided wizard in the UI and view ranked car matches

## Recommendation Engine

The engine combines:
- hard filters: budget, seats, safety, condition, body type, must-have features
- weighted scoring: traffic pattern, economy vs performance, ownership preference, budget proximity
- review-text signals: words like `reliable`, `premium`, `fun to drive`, `cheap maintenance`

The backend returns a shortlist with:
- match score
- reasons for the match
- specs
- price
- review snippet

## Run In Under 2 Minutes

### Prerequisites

- Docker
- Docker Compose

### Start Everything

From the repo root:

```bash
docker compose up --build
```

### Open The App

- UI: `http://localhost:8080`
- API: `http://localhost:3000`
- Swagger: `http://localhost:8080/swagger` or `http://localhost:3000/swagger`

### Stop Everything

```bash
docker compose down
```

## Environment Variables

### API

File: [recommendation-api/.env](./recommendation-api/.env)

Key values:
- `PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_USERNAME`
- `DB_PASSWORD`
- `DB_NAME`

In Docker, `docker-compose.yml` overrides the DB connection so the API talks to the `database` container instead of `localhost`.

### UI

File: [recommendation-ui/.env](./recommendation-ui/.env)

Key value:
- `VITE_API_BASE_URL`

For local UI development it points to `http://localhost:3000`.
In Docker, the UI image is built with `VITE_API_BASE_URL=/api`, and nginx proxies that to the API container.

## File Structure

```text
.
├── context.md
├── docker-compose.yml
├── recommendation-api/
│   ├── .env
│   ├── Dockerfile
│   ├── data/
│   ├── src/
│   └── scripts/
└── recommendation-ui/
    ├── .env
    ├── Dockerfile
    ├── nginx/
    └── src/
```

## Very Short File Guide

### Root

- [context.md](./context.md): product and implementation spec used by AI tools context for the app
- [docker-compose.yml](./docker-compose.yml): starts DB, API, and UI on a shared Docker network
- [README.md](./README.md): quickstart and repo overview

### API

- [recommendation-api/Dockerfile](./recommendation-api/Dockerfile): production image for the NestJS API using `pnpm`
- [recommendation-api/.env](./recommendation-api/.env): local API environment variables
- [recommendation-api/src/main.ts](./recommendation-api/src/main.ts): Nest bootstrap and Swagger setup
- [recommendation-api/src/app.module.ts](./recommendation-api/src/app.module.ts): root module, config, TypeORM wiring
- [recommendation-api/src/entities/used-car.entity.ts](./recommendation-api/src/entities/used-car.entity.ts): database entity for seeded and synthetic car fields
- [recommendation-api/src/seed/seed.service.ts](./recommendation-api/src/seed/seed.service.ts): first-run CSV seed logic with duplicate protection
- [recommendation-api/src/recommendations/recommendations.controller.ts](./recommendation-api/src/recommendations/recommendations.controller.ts): recommendation endpoints
- [recommendation-api/src/recommendations/recommendations.service.ts](./recommendation-api/src/recommendations/recommendations.service.ts): filter + weighted scoring engine
- [recommendation-api/src/recommendations/recommendation.types.ts](./recommendation-api/src/recommendations/recommendation.types.ts): DTOs and Swagger schemas
- [recommendation-api/data/cardekho_dataset.csv](./recommendation-api/data/cardekho_dataset.csv): source dataset used for seeding
- [recommendation-api/scripts/select-used-cars.sql](./recommendation-api/scripts/select-used-cars.sql): sample query to inspect seeded DB rows

### UI

- [recommendation-ui/Dockerfile](./recommendation-ui/Dockerfile): production image for the React app using `pnpm`
- [recommendation-ui/.env](./recommendation-ui/.env): local UI environment variables
- [recommendation-ui/nginx/default.conf](./recommendation-ui/nginx/default.conf): serves the built UI and proxies `/api` + `/swagger`
- [recommendation-ui/src/main.tsx](./recommendation-ui/src/main.tsx): React app entry
- [recommendation-ui/src/App.tsx](./recommendation-ui/src/App.tsx): top-level UI state and page composition
- [recommendation-ui/src/types.ts](./recommendation-ui/src/types.ts): shared frontend types
- [recommendation-ui/src/constants.ts](./recommendation-ui/src/constants.ts): wizard options and default state
- [recommendation-ui/src/utils/formatters.ts](./recommendation-ui/src/utils/formatters.ts): currency and number formatting helpers
- [recommendation-ui/src/components/HeroSection.tsx](./recommendation-ui/src/components/HeroSection.tsx): hero and progress UI
- [recommendation-ui/src/components/WizardSection.tsx](./recommendation-ui/src/components/WizardSection.tsx): questionnaire wrapper and navigation
- [recommendation-ui/src/components/StepContent.tsx](./recommendation-ui/src/components/StepContent.tsx): wizard step screens
- [recommendation-ui/src/components/SummarySection.tsx](./recommendation-ui/src/components/SummarySection.tsx): current filter summary
- [recommendation-ui/src/components/ResultsSection.tsx](./recommendation-ui/src/components/ResultsSection.tsx): recommendation results cards
- [recommendation-ui/src/components/Shared.tsx](./recommendation-ui/src/components/Shared.tsx): shared UI primitives and loading/empty states

## Local Development

If you want to run services outside Docker:

### API

```bash
cd recommendation-api
pnpm install
pnpm start:dev
```

### UI

```bash
cd recommendation-ui
pnpm install
pnpm dev
```

## Notes

- The database is persisted in the Docker volume `pgdata`
- The seed service skips reseeding if data already exists
- Swagger is available at `/swagger`

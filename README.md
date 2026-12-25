# FitClass

FitClass is a fitness management application for trainers and members. It will help trainers organize training activities and members follow their workouts.

## Project structure

- `web/` contains the React, TypeScript, Vite and Tailwind frontend.
- `api/` contains the Express and TypeScript backend.

## Development

Install dependencies from the project root with `npm install`.

Start the frontend in one terminal with `npm run dev:web` and the API in a second terminal with `npm run dev:api`.

Open `http://localhost:5173` for the frontend and `http://localhost:3000/api/health` for the API health check. The API returns a JSON response with status `ok`.

## Checks and builds

Run `npm run typecheck` to check both TypeScript projects and `npm run build` to build both applications. After building, start the API with `npm run start --workspace api`.

## PostgreSQL and Prisma

Install PostgreSQL and start its server. In pgAdmin, create a database named `fitclass` and use a PostgreSQL account that can create tables in it. The account used by `prisma migrate dev` also needs permission to create a shadow database.

Copy `api/.env.example` to `api/.env` if the file does not already exist. Replace `USER` and `PASSWORD` with your local database credentials. Update the host and port if needed. URL-encode special characters in the username or password. Keep `api/.env` private and out of Git.

From the project root, run these commands after `npm install`.

```bash
npm run db:validate --workspace api
npm run db:generate --workspace api
npm run db:deploy --workspace api
npm run db:seed --workspace api
npm run db:inspect --workspace api
```

`db:deploy` applies the existing migration to the configured database. Use `npm run db:migrate --workspace api` during development when creating a new migration after a schema change.

The seed uses fixed IDs and upserts, so running it again updates the same sample records. `db:inspect` prints members and workouts with their exercises. The health endpoint remains available at `http://localhost:3000/api/health`.

## Workout API

Start the API and web app in separate terminals with `npm run dev:api` and `npm run dev:web`. Open `http://localhost:3000/api/workouts` to inspect the JSON returned from PostgreSQL. The Home and Workouts pages load this endpoint with TanStack Query.

The frontend defaults to `/api`, which Vite proxies to `http://localhost:3000` during development. To configure the base URL, copy `web/.env.example` to `web/.env` and edit `VITE_API_BASE_URL`. In production, configure your hosting server to forward `/api` to the API, or provide an API URL with an appropriate cross-origin configuration. Never put database credentials in frontend environment variables.

The exercise form on Workouts adds a temporary item to the current page only. It does not write to PostgreSQL.

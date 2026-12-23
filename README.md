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

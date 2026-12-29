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

Copy `api/.env.example` to `api/.env` if the file does not already exist. Replace `USER` and `PASSWORD` with your local database credentials. Update the host and port if needed. URL-encode special characters in the username or password. Set `JWT_SECRET` to a random secret of at least 32 characters, for example with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep `api/.env` private and out of Git.

From the project root, run these commands after `npm install`.

```bash
npm run db:validate --workspace api
npm run db:generate --workspace api
npm run db:deploy --workspace api
npm run db:seed --workspace api
npm run db:inspect --workspace api
```

`db:deploy` applies the existing migration to the configured database. Use `npm run db:migrate --workspace api` during development when creating a new migration after a schema change.

The seed uses fixed IDs and upserts, so running it again updates the same sample records. Passwords are hashed with bcrypt (cost 12) before they are saved; no plain-text passwords or password hashes are returned by the API. `db:inspect` prints members and workouts with their exercises (without password hashes). The health endpoint remains available at `http://localhost:3000/api/health`.

## Workout API

Start the API and web app in separate terminals with `npm run dev:api` and `npm run dev:web`. Open `http://localhost:3000/api/workouts` to inspect the JSON returned from PostgreSQL. The Home and Workouts pages load this endpoint with TanStack Query.

The frontend defaults to `/api`, which Vite proxies to `http://localhost:3000` during development. To configure the base URL, copy `web/.env.example` to `web/.env` and edit `VITE_API_BASE_URL`. In production, configure your hosting server to forward `/api` to the API, or provide an API URL with an appropriate cross-origin configuration. Never put database credentials in frontend environment variables.

The exercise form on Workouts adds a temporary item to the current page only. It does not write to PostgreSQL.

## Authentication (local development)

`POST /api/login` accepts `{ "email", "password" }`, verifies the password with bcrypt, and returns `{ "token", "member" }`, where `token` is an HS256 JWT that expires after 1 hour and `member` contains only `id`, `name`, `email`, and `role`. Invalid credentials return `401`; missing email or password returns `400`.

The seed creates two local test accounts (both with the same synthetic development password):

- Member: `demo@fitclass.local` / `FitClassDemo123!` (role `member`)
- Trainer: `trainer@fitclass.local` / `FitClassDemo123!` (role `trainer`)

This is a synthetic local development password only; do not reuse it for real accounts or commit it to `.env`. The other seeded sample members use the same local demo password and role `member`.

`GET /api/me` is a protected route used to verify authentication. Send `Authorization: Bearer <token>` to receive the signed-in member's public profile. Missing, malformed, invalid, or expired tokens return `401`. The JWT secret is read only from `JWT_SECRET` in `api/.env` on the server; it is never placed in frontend code.

Example with curl:

```bash
curl -X POST http://localhost:3000/api/login -H "Content-Type: application/json" -d "{\"email\":\"demo@fitclass.local\",\"password\":\"FitClassDemo123!\"}"
curl http://localhost:3000/api/me -H "Authorization: Bearer <token>"
```

In Postman, send a `POST` to `http://localhost:3000/api/login` with body type **raw / JSON** containing the email and password, copy `token` from the response, then create a `GET` request to `http://localhost:3000/api/me` with the **Authorization** tab set to **Bearer Token** and paste the token.

### Login screen

Open `http://localhost:5173` to use the FitClass login screen (built with React Hook Form). Without a session, the Home, Workouts, and Profile pages redirect to `/login`. Sign in with one of the local demo accounts above; the app stores the JWT and member details in `localStorage` under `fitclass.auth`, sends `Authorization: Bearer <token>` on API requests, and verifies the session with `GET /api/me`. Use **Log out** in the header to clear the stored session and return to `/login`. No JWT secret is stored in frontend environment variables.

## Roles (trainer and member)

There are exactly two roles: `trainer` and `member`. The role is stored on the `Member` record and included in the server-signed JWT. `requireAuth` returns `401` for missing or invalid tokens; `requireRole` reads the current role from PostgreSQL and returns `403` when the role is not allowed, so permissions cannot be bypassed through the frontend or a client-supplied `role` field.

| Endpoint | Trainer | Member | Unauthenticated |
|---|---|---|---|
| `GET /api/members` | `200` | `403` | `401` |
| `POST /api/members` (`name`, `email`, `password`, min 8 chars) | `201` | `403` | `401` |

New accounts created through `POST /api/members` are always assigned `role: "member"`; their passwords are hashed with bcrypt and never returned. Passwords and roles cannot be set on registration by the client.

In the web app, trainers see a **Members** navigation link and the `/members` screen to view and create members. Members do not see the trainer link or form; navigating directly to `/members` shows a clear 403 forbidden state. Home and Profile adapt their copy and role badge to the signed-in role. Tokens issued before roles were added are rejected on verification, so sign in again after pulling these changes.

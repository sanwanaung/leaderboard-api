# Real-Time Leaderboard API

A TypeScript and Express backend for managing games, submitting scores, and displaying leaderboards. This is a personal backend learning project based on the [roadmap.sh Real-Time Leaderboard System project](https://roadmap.sh/projects/realtime-leaderboard-system).

## Features

- User signup, email verification, signin, access tokens, and refresh-token cookies
- Authenticated game creation, editing, and deletion
- Authenticated score submission with permanent PostgreSQL history
- Per-user, per-game score aggregates
- Redis Sorted Set synchronization and startup rebuild from PostgreSQL
- Global and per-game leaderboards with pagination and shared ranks for ties
- Authenticated current-user ranking endpoints
- A date-range top players report calculated from score history in PostgreSQL

## Technology

- Node.js and TypeScript
- Express 5
- PostgreSQL and `pg`
- Redis and the `redis` Node.js client
- Zod request validation
- `node-pg-migrate` database migrations
- Resend email delivery
- Docker Compose for the API, migration job, PostgreSQL, and Redis

## Requirements

- Node.js 26 (the Docker image uses Node 26)
- pnpm 12.30.1
- PostgreSQL and Redis for local development, or Docker with Docker Compose
- A Resend API key for email verification and password reset email delivery

## Environment setup

Copy `.env.example` to `.env` and set the values for your environment. Do not commit real credentials.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime environment, such as `development` or `production` |
| `PORT` | HTTP port; the project defaults to `8081` in Docker |
| `APP_BASE_URL` | Base URL used to build email verification links |
| `POSTGRES_USER` | PostgreSQL username used by Docker Compose |
| `POSTGRES_PASSWORD` | PostgreSQL password used by Docker Compose |
| `POSTGRES_DB` | PostgreSQL database name used by Docker Compose |
| `DATABASE_URL` | PostgreSQL connection string used by the API and migrations |
| `REDIS_URL` | Redis connection string |
| `RESEND_API_KEY` | Resend API key; required by the application configuration |
| `ACCESS_TOKEN` | Secret used to sign and verify access JWTs |
| `REFRESH_TOKEN` | Secret used to sign and verify refresh JWTs |
| `RESET_TOKEN_SECRET` | Secret used for password-reset token utilities |

The example connection URLs use the Compose service names `postgresql` and `redis`. When running the API directly on your host, change the hosts to the ports exposed on your machine, commonly `localhost`.

## Run with Docker Compose

After configuring `.env`, start the project with:

```bash
docker compose up --build
```

Compose waits for PostgreSQL and Redis health checks. The `migrate` service applies database migrations, and the API waits for that service to complete successfully before starting. PostgreSQL and Redis data are stored in named Docker volumes.

The API is exposed at `http://localhost:8081` and is bound to the host loopback interface.

To stop the services:

```bash
docker compose down
```

This keeps named volumes. To remove the database and Redis data too, use `docker compose down --volumes`.

## Run locally

Start PostgreSQL and Redis, configure `.env` for their local addresses, then install dependencies and build the project:

```bash
pnpm install
pnpm run build
pnpm run db:migrate
pnpm run dev
```

Run migrations before starting the API. The development server watches source files and uses the configured `PORT`.

## Available commands

| Command | Description |
| --- | --- |
| `pnpm run dev` | Start the development server with file watching |
| `pnpm run build` | Compile TypeScript into `dist/` |
| `pnpm run db:migrate` | Apply migrations using the compiled migration files |
| `pnpm run db:migrate:prod` | Apply compiled migrations with Node.js |

## API

All API routes use the `/api/v1` prefix. Successful responses use the project’s `status`, `data`, and `message` fields; paginated responses also include `meta.pagination`. Errors use `status: "error"` and an error code and message.

### Authentication

| Method | Path | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/signup` | No | Create an account and send an email verification link |
| `GET` | `/api/v1/auth/verify-email?token=...` | No | Verify an email address |
| `POST` | `/api/v1/auth/signin` | No | Sign in with an email or username and password |
| `POST` | `/api/v1/auth/refresh-token` | Refresh cookie | Issue new access and refresh tokens |
| `POST` | `/api/v1/auth/forgot-password` | No | Request a password-reset email |
| `POST` | `/api/v1/auth/new-password` | No | Set a new password using a reset code |

Signup body:

```json
{
  "name": "Alex Player",
  "email": "alex@example.com",
  "password": "example-password"
}
```

Signin body:

```json
{
  "identifier": "alex@example.com",
  "password": "example-password"
}
```

Signin returns an access token in the response data. The refresh token is sent in an HTTP-only cookie named `token`. Send the access token to protected routes with:

```http
Authorization: Bearer <access-token>
```

The password reset request body is:

```json
{
  "code": "code-from-email",
  "newPassword": "new-example-password"
}
```

### Games

All game management routes require a valid access token.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/v1/games` | Create a game |
| `PATCH` | `/api/v1/games/:id` | Update a game |
| `DELETE` | `/api/v1/games/:id` | Delete a game and its related score data |

Create body:

```json
{
  "name": "Puzzle Sprint",
  "description": "A short puzzle challenge",
  "is_active": true
}
```

For updates, provide one or more of `name`, `description`, and `is_active`. Inactive games do not accept new score submissions.

### Score submission

`POST /api/v1/scores` requires an access token. The user ID is taken from the verified token, not the request body.

```json
{
  "game_id": "00000000-0000-4000-8000-000000000001",
  "score": 1500
}
```

Scores must be nonnegative integers no greater than `2147483647`. Accepted submissions are stored in PostgreSQL. The per-user, per-game aggregate tracks the sum of submissions, highest score, and score from the chronologically latest submission.

### Leaderboards and user rankings

Global and per-game leaderboard read endpoints are public. The personal ranking endpoints require an access token.

| Method | Path | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/leaderboards/global?page=1&limit=10` | No | Global leaderboard, summing each user’s best score in each game |
| `GET` | `/api/v1/leaderboards/games/:gameId?page=1&limit=10` | No | Leaderboard for one game, using each user’s best score |
| `GET` | `/api/v1/leaderboards/me` | Yes | Authenticated user’s global ranking |
| `GET` | `/api/v1/leaderboards/games/:gameId/me` | Yes | Authenticated user’s ranking in one game |

`page` defaults to `1` and `limit` defaults to `10`. The maximum limit is `100`. Higher scores rank first. Equal scores share a rank, and usernames determine display order among tied users. A user without a score receives a response indicating that no ranking exists yet.

Redis stores leaderboard members as user IDs:

- `leaderboard:global` stores the sum of each user’s per-game best scores.
- `leaderboard:game:{gameId}` stores per-game best scores.

PostgreSQL is the source of truth. Redis is rebuilt from `user_game_scores` during application startup. If Redis synchronization fails after a score submission or game deletion, PostgreSQL changes remain committed and a later rebuild can restore Redis values.

Redis Sorted Set scores use floating-point values. Global scores must remain safe JavaScript integers (at most `2^53 - 1`) to avoid losing integer precision.

### Top players report

`GET /api/v1/reports/top-players` requires an access token.

```text
/api/v1/reports/top-players?start_date=2026-12-01T00:00:00Z&end_date=2026-12-25T00:00:00Z&page=1&limit=10
```

Both dates are required ISO 8601 date/time values, and `start_date` must be earlier than `end_date`. The report includes score submissions where `created_at >= start_date` and `created_at < end_date`. It groups submissions by user and ranks users by the sum of submitted scores in the period. Equal totals share a rank; usernames provide stable display ordering. Pagination uses the same defaults and maximum as the leaderboard endpoints.

## Database

Migrations create and update these tables:

- `users`: account details and email verification timestamp
- `email_verification_tokens`: hashed verification tokens and expiration
- `password_reset_tokens`: hashed reset codes, expiration, and an attempts counter
- `games`: game name, description, and active status
- `scores`: permanent score submission history with user, game, score, and timestamp
- `user_game_scores`: one aggregate row per user and game, including total, best, latest score, and latest score timestamp

User and game foreign keys cascade to related score and aggregate rows when deleted. The game deletion route also removes its Redis game leaderboard and refreshes affected global scores.

## Project structure

```text
src/
├── app/                 # Express app and route mounting
├── config/              # Environment configuration
├── database/            # Migration runner
├── libs/                # PostgreSQL, Redis, and Resend clients
├── middlewares/         # Authentication, validation, and error handling
├── modules/
│   ├── auth/            # Authentication routes, handlers, services, and templates
│   ├── game/            # Game management
│   ├── leaderboard/     # Leaderboards, rankings, Redis synchronization, and rebuild
│   ├── reports/         # Historical top players report
│   ├── score/           # Score submission
│   └── users/           # User database operations and username utilities
├── types/               # Shared TypeScript types
├── utils/               # API response, errors, and logging
└── server.ts            # Database/Redis startup and HTTP server lifecycle
migrations/              # PostgreSQL schema migrations
```

## Current learning-project limitation

The password reset table has an `attempts` column, but the API currently cannot increment attempts for an invalid code on a per-token basis. The `/auth/new-password` request contains a code and new password, but no account identifier that can safely associate an invalid code with a user’s reset-token row.

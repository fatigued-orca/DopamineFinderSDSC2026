# Backend

This folder contains the starter Express + MongoDB backend used for onboarding and feature development.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local env file according to the example env file:

```bash
cp .env.example .env
```

3. Fill in the values in `.env`.
you can bug Edward for this step.

## Environment variables

- `PORT`: Port the server listens on.
- `DATABASE_URL`: MongoDB connection string used by Mongoose.

## Run

Start the backend with:

```bash
npm start
```

For local development, `npm run dev` uses the same TypeScript entrypoint with restart-on-change behavior.

## Maintenance scripts

- `npm run refresh:daily-scavenger-hunt`: creates the next scavenger-hunt challenge.
- `npm run refresh:daily-card-flip`: creates the next card-flip challenge.
- `npm run refresh:daily-challenges`: runs both daily refresh jobs in sequence.
- `npm run refresh:weekly-leaderboard`: processes stale leaderboard cohorts, applies promotion/demotion, resets weekly XP, and pre-assigns users into current-week cohorts.
- `npm run refresh:shuffle-scores`: shuffles the scores of the products to randomize the order in which they appear.

### Cloud cron scheduling

Run these scripts from your cloud scheduler (for example, a hosted cron service or platform scheduler):

- Daily jobs: schedule once per day at your target reset time.
- Weekly leaderboard job: schedule once per week immediately after the weekly boundary.

Suggested weekly cadence for the current leaderboard logic:

- Sunday 12:05 AM America/Los_Angeles (a short buffer after midnight avoids boundary race conditions).

The weekly script is idempotent by design and can be retried safely: stale cohorts are claimed via their `processed` flag and users are only assigned when `currentCohortId` is null.

## Sample API

The sample training-notes pathway is mounted at `/api/training-notes`.

- `GET /api/training-notes` lists notes.
- `GET /api/training-notes/:noteId` fetches a single note.
- `POST /api/training-notes` creates a note.

Example POST body:

```json
{
  "title": "Test training note",
  "content": "This is a simple note used to test the POST route."
}
```

## Notes

- `.env` is ignored by git, so keep secrets there.
- The code is intentionally split into controllers, services, models, routes, middleware, types, and utils to show the project structure cleanly.
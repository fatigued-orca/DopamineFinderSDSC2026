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
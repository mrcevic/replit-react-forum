# User Forum

A full-stack forum web application built with React, Express, and PostgreSQL.

## Tech Stack

- **Frontend:** React + Vite + Tailwind CSS + shadcn/ui
- **Backend:** Express 5 + Drizzle ORM
- **Database:** PostgreSQL
- **Monorepo:** pnpm workspaces
- **API Layer:** OpenAPI 3.1 spec with generated Zod schemas and React Query hooks

## Project Structure

```
├── artifacts/
│   ├── forum/              # React + Vite frontend
│   └── api-server/         # Express API server
├── lib/
│   ├── api-spec/           # OpenAPI specification (openapi.yaml)
│   ├── api-zod/            # Auto-generated Zod validation schemas
│   ├── api-client-react/   # Auto-generated React Query hooks
│   └── db/                 # Drizzle ORM schema and database client
├── pnpm-workspace.yaml
└── package.json
```

## Prerequisites

- **Node.js** >= 20
- **pnpm** >= 9
- **PostgreSQL** 15+

## Deployment Steps

### 1. Clone the repository

```bash
git clone <repository-url>
cd <repository-name>
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env` file in the project root (or set these in your hosting environment):

| Variable       | Description                            | Example                                              |
| -------------- | -------------------------------------- | ---------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string           | `postgresql://user:password@localhost:5432/forum_db`  |
| `SESSION_SECRET` | Secret key for signing session cookies | Any long random string                               |
| `PORT`         | Port for the API server                | `3001`                                               |

### 4. Set up the database

Ensure PostgreSQL is running, then push the schema:

```bash
pnpm --filter @workspace/db run db:push
```

This creates the required tables (`threads`, `replies`, `categories`) automatically via Drizzle.

### 5. Generate the API client code

If the generated API client or Zod schemas are not already built, run:

```bash
pnpm --filter @workspace/api-spec run codegen
```

### 6. Build the project

```bash
pnpm run build
```

This runs typechecking across all packages and builds each artifact.

### 7. Start the API server

```bash
pnpm --filter @workspace/api-server run start
```

The API server starts on the port defined by the `PORT` environment variable.

### 8. Serve the frontend

For production, build and serve the frontend static files:

```bash
pnpm --filter @workspace/forum run build
pnpm --filter @workspace/forum run serve
```

Alternatively, configure your reverse proxy (e.g., Nginx) to serve the built files from `artifacts/forum/dist/` and proxy `/api/*` requests to the API server.

### Development

To run both the frontend and API server in development mode:

```bash
# Terminal 1 — API server
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend dev server
pnpm --filter @workspace/forum run dev
```

### Deploying on Replit

If you are running this project on Replit:

1. The PostgreSQL database is automatically provisioned and `DATABASE_URL` is set.
2. Set the `SESSION_SECRET` secret in the Replit Secrets tab.
3. Click **Deploy** to publish. Replit handles building, hosting, TLS, and health checks automatically.

## Features

- **Threads** — Create, view, search, and filter discussion threads by category
- **Replies** — Post replies to threads
- **Categories** — Organize threads into categories
- **Admin Panel** — Accessible at `/admin` (no public navigation link)
  - Dashboard with forum statistics and recent activity
  - Manage categories (create, edit, delete)
  - Manage threads (edit, delete)

## Database Schema

### threads

| Column       | Type                     | Description            |
| ------------ | ------------------------ | ---------------------- |
| id           | serial (PK)              | Auto-incrementing ID   |
| title        | text                     | Thread title           |
| content      | text                     | Thread body            |
| author       | text                     | Author name            |
| category     | text                     | Category name          |
| reply_count  | integer (default 0)      | Cached reply count     |
| created_at   | timestamp with time zone | Creation timestamp     |
| updated_at   | timestamp with time zone | Last update timestamp  |

### replies

| Column     | Type                     | Description                          |
| ---------- | ------------------------ | ------------------------------------ |
| id         | serial (PK)              | Auto-incrementing ID                 |
| thread_id  | integer (FK → threads)   | Parent thread (cascade delete)       |
| content    | text                     | Reply body                           |
| author     | text                     | Author name                          |
| created_at | timestamp with time zone | Creation timestamp                   |

### categories

| Column      | Type                     | Description          |
| ----------- | ------------------------ | -------------------- |
| id          | serial (PK)              | Auto-incrementing ID |
| name        | text (unique)            | Category name        |
| description | text (default "")        | Category description |
| created_at  | timestamp with time zone | Creation timestamp   |

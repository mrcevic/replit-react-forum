# Workspace

## Overview

User forum application — a community discussion platform built as a pnpm workspace monorepo using TypeScript.

## App

- **Forum frontend** (`artifacts/forum`): React + Vite web app at `/` with discussions list as landing page, thread detail with replies, and new thread creation
- **API server** (`artifacts/api-server`): Express 5 REST API at `/api` with endpoints for threads, replies, forum stats, recent activity, categories, and admin operations

## Data Model

- **threads**: id, title, content, author, category, reply_count, created_at, updated_at
- **replies**: id, thread_id (FK → threads), content, author, created_at
- **categories**: id, name (unique), description, created_at

## Admin Features (accessible at /admin, no public link)

- `/admin` — admin dashboard overview
- `/admin/categories` — create, edit, delete categories
- `/admin/threads` — view and delete threads with confirmation dialog

## Design

- **Color palette**: BMW-inspired — Primary Blue #0064B2, Accent Blue #4599FE, Deep Navy #031E49, White #FFFFFF, Red Accent #EE0405, Grey #2D4046/#B8CAD1
- **Fonts**: BMWTypeNext (primary), Arial (fallback)
- **Layout**: No sidebar — single-column centered content
- **Theme**: CSS custom properties for light/dark mode via Tailwind v4

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + shadcn/ui + wouter
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

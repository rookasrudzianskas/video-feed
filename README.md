# Video Inspiration Feed

Production-ready MVP scaffold for a first-party video inspiration platform. The system ingests approved media, stores originals and processed outputs in S3-compatible object storage, runs normalization and thumbnail jobs in BullMQ workers, indexes catalog data into Meilisearch, and serves a cursor-paginated endless feed from a Next.js app.

## Architecture

```mermaid
flowchart LR
  Admin[Admin Upload / Provider Ingest] --> API[Next.js App + API Routes]
  API --> Postgres[(Postgres)]
  API --> Redis[(Redis / BullMQ)]
  Redis --> Worker[Worker Runtime]
  Worker --> FFmpeg[ffprobe + ffmpeg]
  Worker --> Storage[(R2 / S3-Compatible Bucket)]
  Worker --> Search[(Meilisearch)]
  Public[Public Feed / Search / Detail] --> API
```

## Repo Layout

- `apps/web`: Next.js 15 app, public pages, admin pages, API routes, auth, and client UI.
- `packages/db`: Prisma schema, migration SQL, Prisma client singleton, DB queries, and DB mutations.
- `packages/storage`: S3-compatible storage client, presign helpers, upload/download utilities, and URL helpers.
- `packages/media`: FFmpeg and ffprobe wrappers, normalization, thumbnail/poster generation, preview generation, and hashing.
- `packages/queue`: Redis connection, BullMQ queues, job payloads, and worker processors.
- `packages/search`: Meilisearch client setup and document indexing helpers.
- `packages/shared`: Zod schemas, cursor helpers, HTTP helpers, aspect-ratio utilities, and trending score logic.
- `scripts`: seed, reindex, backfill, and environment checks.
- `docker`: container files for the web app and worker.

## Implemented Features

- Infinite-scroll public feed with cursor pagination.
- Public video detail page and collection page.
- Admin dashboard, moderation list, upload flow, and collection management page.
- Direct-to-object-storage presigned upload flow.
- Manual ingest and approved-provider ingest endpoints.
- BullMQ ingestion, processing, indexing, and cleanup workers.
- ffprobe metadata extraction plus FFmpeg master, poster, thumbnail, and preview generation.
- Meilisearch indexing and public search.
- Metrics endpoints plus trending score recomputation.
- Prisma schema, initial migration SQL, and seed data.
- Vitest unit/API tests and Playwright infinite-feed test scaffold.

## Environment Variables

Copy `.env.example` to `.env` and set:

```bash
DATABASE_URL=
REDIS_URL=

S3_ENDPOINT=
S3_REGION=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_BUCKET=
S3_PUBLIC_BASE_URL=

MEILISEARCH_URL=
MEILISEARCH_API_KEY=

NEXTAUTH_SECRET=
NEXTAUTH_URL=
ADMIN_EMAIL_ALLOWLIST=
ADMIN_DEMO_PASSWORD=

APP_BASE_URL=
FFMPEG_PATH=ffmpeg
FFPROBE_PATH=ffprobe
NODE_ENV=development
```

## Local Setup

1. `cp .env.example .env`
2. `docker compose up -d`
3. `pnpm install`
4. `pnpm db:generate`
5. `pnpm db:migrate`
6. `pnpm dev:setup`
7. `pnpm seed`
8. `pnpm dev:web`
9. In another shell, `pnpm dev:worker`

## Core Commands

- `pnpm dev:web`: start the Next.js app.
- `pnpm dev:worker`: start BullMQ workers.
- `pnpm seed`: create an admin user, seeded videos, tags, metrics, and a sample collection.
- `pnpm reindex`: sync all videos into Meilisearch.
- `pnpm backfill`: recompute trending scores from stored metrics.
- `pnpm test`: run Vitest suites.
- `pnpm test:e2e`: run Playwright tests.

## Upload and Processing Flow

1. Admin requests `POST /api/uploads/presign`.
2. Browser uploads the original file directly to object storage.
3. Admin submits `POST /api/ingest/manual` with metadata and the raw storage key.
4. API creates the video record and ingestion job, then enqueues BullMQ work.
5. Worker downloads the original, probes metadata, generates master/poster/thumb/preview, uploads processed outputs, updates Postgres, and indexes Meilisearch.
6. Admin publishes the item through `/api/admin/videos/:id/publish`.
7. Public feed surfaces only `published = true`, `status = READY`, `deleted_at IS NULL`, and non-null `published_at`.

## Search and Feed Notes

- Feed pagination is cursor-based only and supports `latest` and `trending` sorts.
- Search indexes title, description, source, tags, and collection names.
- Trending score uses the weighted metric formula described in the spec and can be recomputed with `pnpm backfill`.

## Seed Data

`pnpm seed` creates metadata-first records. It does not generate sample video binaries. The seeded feed is useful for API and UI development; upload real media to exercise FFmpeg processing locally.

## Troubleshooting

- If `pnpm dev:setup` fails, confirm `ffmpeg` and `ffprobe` are installed and on your `PATH`.
- If Prisma commands fail, verify `DATABASE_URL` and that Postgres is running.
- If the worker cannot index search, confirm Meilisearch is available on the configured URL.
- If uploads fail, check the S3/R2 endpoint, credentials, bucket name, and CORS configuration.

## Safety Constraints

- No scraping or runtime hotlinking of third-party social content is implemented.
- Provider ingestion expects approved provider download URLs or partner APIs only.
- Public feed access is limited to internally stored media metadata and processed outputs.

# PostgreSQL setup

The Next.js application now uses PostgreSQL instead of SQLite for personnel, officers, recognition settings and sightings.

## 1. Configure the connection

Copy `.env.example` to `.env`. Keep the `POSTGRES_PASSWORD` and `DATABASE_URL` passwords identical. Change the example password before using this outside local development.

## 2. Start PostgreSQL

Docker Desktop must be running. From the project root:

```powershell
npm run db:up
```

The database uses the `pgvector/pgvector:pg16` image and persists data in the Docker volume `vision_pgdata`.

## 3. Install dependencies and initialize

```powershell
npm install
npm run db:init
```

The schema is also initialized automatically when the application first accesses the database. The first initialization imports the existing `database/gallery.json` personnel seed when the personnel table is empty and creates the existing default officer records and recognition settings.

## 4. Start the application

```powershell
npm run dev
```

## 5. Optional: migrate an existing SQLite database

If you have the old file `database/vision_search.db`, keep a backup and run:

```powershell
npm run db:migrate:sqlite
```

This copies personnel, officers, recognition settings and sightings into PostgreSQL. It does not delete or modify the SQLite source file. The migration script requires Node.js 22 or newer because it reads the old SQLite file using `node:sqlite`.

If `database/vision_search.db` is not present, this optional migration cannot run; the app can still initialize PostgreSQL and import `database/gallery.json`.

## 6. Stop PostgreSQL

```powershell
npm run db:down
```

This stops the database container but keeps its named data volume. Do not run `docker compose down -v` unless you intentionally want to delete the PostgreSQL data volume.

# Fontbox

A cozy home for every font you've downloaded. Drop in font files (or whole zips) and Fontbox sorts them into
families, previews each one in its own typeface, spots fonts you already have, and remembers which fonts you
used on which projects.

## Features

- **Never download twice** — every file is fingerprinted (SHA-256). Re-adding a font tells you where it already lives.
- **See everything at a glance** — every card renders in its own font, with your own preview text and size.
- **Families, not files** — styles are grouped automatically from the font's metadata (designer, licence, version, glyphs, variable axes).
- **Organise your way** — categories (auto-suggested on upload), tags, favourites, notes and a "got it from" link.
- **Projects** — pin families to projects with roles (Heading, Body, Accent, Logo, UI) and see them as a mini style guide.
- **Specimens** — editable type tester with background moods, variable-axis sliders, waterfall, glyph browser and pairings.
- **⌘K search** — find any font, tag or project instantly; if it's not there, you don't have it.
- Drag-and-drop anywhere, zip extraction in the browser, light & dark themes.

## Stack

One Next.js 15 app (App Router, server actions, route handlers) · Drizzle ORM + Postgres · fontkit for font parsing ·
Tailwind CSS v4 · Motion for animation. Font files are stored on local disk (`STORAGE_DIR`).

## Getting started

```bash
pnpm install
cp .env.example .env          # point DATABASE_URL at your Postgres
pnpm db:migrate               # create the tables (the database itself must exist)
pnpm dev                      # http://localhost:3000
```

Create an account at `/register`. You start with five categories (Sans Serif, Serif, Display, Script, Monospace)
that new uploads are auto-filed into.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` / `build` / `start` | Run the app |
| `pnpm db:generate` | Generate a migration after editing `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Browse the database in Drizzle Studio |
| `pnpm lint` / `typecheck` / `test` | Quality checks |

## Layout

```
src/
  app/            routes — (auth) login/register, (app) library, families, projects, api/*
  components/     UI — shell (sidebar, ⌘K), library, family, projects, upload, ui primitives
  db/             Drizzle schema + client
  lib/            auth (DB sessions), queries, server actions, font parsing & ingest, storage
drizzle/          SQL migrations
```

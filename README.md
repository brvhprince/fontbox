<div align="center">

# Fontbox

**A cozy, self-hosted home for every font you've ever downloaded.**

Drop in font files or whole zips. Fontbox sorts them into families, previews each one in its own typeface,
tells you when you already have something, and remembers which fonts you used on which projects.

</div>

<p align="center">
  <img src="docs/screenshots/library.jpg" alt="The Fontbox library: every font previewed in its own typeface with custom sample text" width="100%">
</p>
<p align="center">
  <img src="docs/screenshots/family.jpg" alt="A font family page with an editable type tester, background moods, waterfall and an organise panel" width="100%">
</p>

## Why

Fonts get downloaded for a project, then vanish into a Downloads folder. Months later you need one again, can't
find it, and download it a second time. Fontbox is the shelf they should have gone on.

- **Never download twice:** every file is fingerprinted. Add something you already have and Fontbox tells you where it is.
- **See everything at a glance:** every font renders in its own face, with your own preview text and size.
- **Families, not files:** styles are grouped automatically, and TTF/OTF/WOFF/WOFF2 copies of the same style are kept together.
- **Organise your way:** categories (auto-suggested on upload), tags, favourites, notes and a "got it from" link.
- **Remember what you used:** pin families to projects with roles like Heading, Body or Logo, and see them as a mini style guide.
- **Proper specimens:** an editable type tester with background moods, variable-axis sliders, waterfall, glyph browser and pairings.
- **⌘K everything:** search fonts, designers, tags and projects. If it isn't there, you don't have it.

## Self-hosting with Docker

You need [Docker](https://docs.docker.com/get-docker/) with Compose. Fontbox runs alongside its own Postgres:

```bash
mkdir fontbox && cd fontbox
curl -fsSLO https://raw.githubusercontent.com/brvhprince/fontbox/main/compose.yml
docker compose up -d
```

Open **http://localhost:3000** and create an account. Database migrations run on start-up, and your font files
live in a Docker volume. The image is published for `linux/amd64` and `linux/arm64` as
`ghcr.io/brvhprince/fontbox` and on Docker Hub as [`pennycodes/fontbox`](https://hub.docker.com/r/pennycodes/fontbox).

To build from source instead, clone the repo, swap `image:` for `build: .` in `compose.yml`, and run
`docker compose up -d --build`.

### Configuration

Put overrides in a `.env` file next to `compose.yml`:

| Variable | Default | What it does |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | `fontbox` | Database password. **Change it** if the machine is reachable by others. |
| `FONTBOX_PORT` | `3000` | Port Fontbox is published on. |
| `COOKIE_SECURE` | *(on in production)* | Set to `false` (in `compose.yml`) if you open Fontbox over plain `http://` from another device, e.g. `http://192.168.1.20:3000`. Leave it on behind HTTPS. |

Already run Postgres? Use just the app image:

```bash
docker run -d --name fontbox --restart unless-stopped \
  -p 3000:3000 -v fontbox_storage:/data/storage \
  -e DATABASE_URL=postgresql://user:pass@host:5432/fontbox \
  ghcr.io/brvhprince/fontbox:latest
```

### Updating

```bash
docker compose pull && docker compose up -d
```

New database migrations are applied automatically when the container starts.

### Backups

Everything worth keeping lives in two volumes: `fontbox_db` (Postgres) and `fontbox_storage` (font files).

```bash
docker compose exec db pg_dump -U fontbox fontbox > fontbox.sql
docker compose cp fontbox:/data/storage ./fontbox-storage
```

### Releases

Images are built and smoke-tested by GitHub Actions. Pushing a tag like `v0.2.0` publishes `:0.2.0`, `:0.2` and
`:latest` and creates a GitHub Release. Pre-release tags (`v0.3.0-rc.1`) only publish their exact version.

## A note on font licences

Fontbox stores fonts **on your own server** and serves them only to you, the signed-in user. It doesn't publish
or share them. Many commercial font licences still restrict where font files may be stored or uploaded, so check
the terms of the fonts you add, especially if you host Fontbox somewhere other people can reach. Fontbox shows any
licence information embedded in a font on its **About** tab.

## Development

You need Node 22+, pnpm 8 and a Postgres database.

```bash
pnpm install
cp .env.example .env          # point DATABASE_URL at your Postgres
createdb fontbox              # or create the database however you like
pnpm db:migrate               # create the tables
pnpm dev                      # http://localhost:3000
```

No local Postgres? `docker run -d --name fontbox-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=fontbox -p 5432:5432 postgres:17-alpine`
matches the default `DATABASE_URL` in `.env.example`.

| Script | What it does |
| --- | --- |
| `pnpm dev` / `build` / `start` | Run the app |
| `pnpm db:generate` | Create a migration after editing `src/db/schema.ts` |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:studio` | Browse the database in Drizzle Studio |
| `pnpm lint` / `typecheck` / `test` | Quality checks (also run in CI) |

### How it fits together

One Next.js 15 app (App Router, server actions, route handlers) with **Drizzle ORM** on Postgres,
**fontkit** for reading font metadata, **Tailwind CSS v4** and **Motion** for the UI.

```
src/
  app/          routes: (auth) login/register · (app) library, families, projects · api/* (upload, files, health)
  components/   shell (sidebar, ⌘K), library, family, projects, upload queue, ui primitives
  db/           Drizzle schema + client
  lib/          sessions, queries, server actions, font parsing & ingest, file storage
drizzle/        SQL migrations
```

Uploads are parsed on the server: Fontbox fingerprints each file, reads its name table and OS/2 metrics, and
files it into a family. Previews load each font lazily in the browser with the FontFace API, so large libraries
stay fast.

## Contributing

Issues and pull requests are welcome. Fontbox is a personal project maintained when time allows, so please open an
issue to discuss larger changes before building them. Run `pnpm lint && pnpm typecheck && pnpm test` before
opening a PR.

## Licence

[AGPL-3.0](LICENSE). You're free to use, modify and self-host Fontbox. If you run a modified version as a service
for others, you must share your changes under the same licence.

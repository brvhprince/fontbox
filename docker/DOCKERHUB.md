# Fontbox

A cozy, self-hosted home for every font you've ever downloaded. Drop in font files or whole zips and Fontbox
sorts them into families, previews each one in its own typeface, tells you when you already have something, and
remembers which fonts you used on which projects.

**Source and docs:** [github.com/brvhprince/fontbox](https://github.com/brvhprince/fontbox)

## What it does

- **Never download twice:** every file is fingerprinted; re-adding a font tells you where it already lives
- **See everything at a glance:** every font renders in its own face, with your own preview text and size
- **Families, not files:** styles are grouped automatically, and TTF/OTF/WOFF/WOFF2 copies of a style are kept together
- **Organise:** auto-suggested categories, tags, favourites, notes and a "got it from" link
- **Projects:** pin families to projects with roles (Heading, Body, Logo…) and see them as a mini style guide
- **Specimens:** type tester with variable-axis sliders, waterfall, glyph browser and pairings
- Drag and drop anywhere (zips are unpacked for you), ⌘K search, light and dark themes

## Quick start

Fontbox needs Postgres. The compose file runs both:

```bash
mkdir fontbox && cd fontbox
curl -fsSLO https://raw.githubusercontent.com/brvhprince/fontbox/main/compose.yml
docker compose up -d
```

Open `http://localhost:3000` and create your account. Database migrations run automatically on start-up.

Or with `docker run` against your own Postgres:

```bash
docker run -d --name fontbox --restart unless-stopped \
  -p 3000:3000 -v fontbox_storage:/data/storage \
  -e DATABASE_URL=postgresql://user:pass@host:5432/fontbox \
  pennycodes/fontbox:latest
```

The image runs on `linux/amd64` and `linux/arm64` (PCs, servers, Apple Silicon, Raspberry Pi 4/5). The same image is also published as `ghcr.io/brvhprince/fontbox`.

## Data

Font files live in the `/data/storage` volume; everything else (families, tags, projects, accounts) is in Postgres.
Back up both.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | — | Postgres connection string (required) |
| `COOKIE_SECURE` | `true` | Set to `false` when opening Fontbox over plain http from another device |
| `AUTO_MIGRATE` | `true` | Apply database migrations on start-up |
| `PORT` | `3000` | Port inside the container |

## Tags

| Tag | Meaning |
| --- | --- |
| `latest` | Newest stable release |
| `1.2.3` | An exact release |
| `1.2` | Newest patch of a minor release |
| `1` | Newest release of a major version (from 1.0 onwards) |
| `1.3.0-rc.1` | Pre-releases, only by exact tag |

## A note on font licences

Fontbox keeps fonts on your own server and serves them only to you. Many commercial font licences still restrict
where font files may be stored, so check the terms of the fonts you add.

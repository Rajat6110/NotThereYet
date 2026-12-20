# NOT THERE YET - Crafted with Love , By - AMITESH.

*A personal travel archive & diary.* Not a travel agency, not a booking platform,
not a feed. One owner's record of places, people, and everything in between.

> Capture first. Organise later. Write only if you want to.

---

## What this is

Two experiences, one codebase:

- **The public site** — homepage, the **Atlas** (a personal Been/Next map — the
  project's signature element), Been chapters, Next list, Memories (journeys ·
  Alive · Learnings), individual trip chapters at `/trips/<slug>`, Alongside
  (the people), Postcards, Journey (running numbers + year timeline), Somewhere
  (a random find behind a real transition), and Why (a dated answer that is
  allowed to change).
- **The studio** (`/admin`, authenticated) — dashboard, a calm seven-step trip
  flow, drag-and-drop media upload with progress + retry, the **media inbox**
  (capture now, assign whenever), full CRUD for destinations, people,
  postcards and learnings, draft/publish states, and a versioned Why editor.

## Stack

| Layer      | Choice |
|------------|--------|
| Framework  | Next.js 15 (App Router, TypeScript, Server Components first), React 19 |
| Styling    | Tailwind CSS, "alpine night" tokens: night, snow, mist, amber (Been), lichen (Next) |
| Typefaces  | Newsreader (diary serif) + Schibsted Grotesk (sans) + Anton (wordmark only), self-hosted |
| 3D         | three.js via @react-three/fiber — the night globe on the homepage, atlas and trip pages |
| Data       | PostgreSQL hosted on **Supabase**, accessed through **Prisma** |
| Auth       | Supabase Auth (email/password), session via `@supabase/ssr` cookies |
| Storage    | Supabase Storage bucket `media`; only paths/metadata live in Postgres |
| Map        | 3D globe (land dots in `public/globe-land.bin`, built by `scripts/generate-globe-dots.mjs`) + a Leaflet/OSM flat-map toggle |

## Prerequisites

- Node.js **18.18+** (20 LTS recommended)
- A free [Supabase](https://supabase.com) project

## Setup

```bash
npm install
cp .env.example .env.local   # then fill it in (below)
```

### 1. Fill `.env.local`

- `DATABASE_URL` — Supabase → Project Settings → Database → connection URI
  (use the pooled `6543` port for serverless-friendly access).
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Project Settings → API.
- `SUPABASE_SERVICE_ROLE_KEY` — same page; **server-only**, never exposed.
- `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000` locally.

### 2. Create the schema and seed the demo archive

```bash
npx prisma migrate dev --name init     # creates every table from prisma/schema.prisma
```

Then open the **Supabase SQL editor** and run
`supabase/migrations/20250101000000_init_rls.sql`. That enables Row Level
Security everywhere: anyone may read the public diary; only the authenticated
owner (`auth.uid() = user_id`) may write. It also creates the `media` storage
bucket with matching policies. (Prisma connects directly and enforces ownership
checks in its server actions too — RLS is the second wall, not the only one.)

Seed the demo content:

```bash
npm run db:seed
```

This creates the launch-state archive exactly as designed: **3 trips, 5
destinations, 3 people, 2 postcards, 1 learning, 1 why-answer**. Every demo
photograph was verified live against Unsplash before shipping — no invented
URLs, no placeholders. Demo rows point at the Unsplash CDN; your own uploads
go to your own Supabase Storage. Re-run safely anytime; use `RESET_DEMO=1 npm run db:seed`
to rebuild just the demo rows.

### 3. Create the owner account

The studio logs in through Supabase Auth, so on a fresh project **no account
exists yet** — this command creates it *and* links the seeded demo archive to
you (otherwise RLS would lock you out of editing the demo rows):

```bash
npm run owner:create -- your@email.com "your-password"
```

It creates the auth user (confirmed, no email click needed), syncs the
archive's `users` row, and re-points every seeded row from the placeholder
owner onto your real auth UID. If the email already exists as a Supabase user,
the archive is simply linked to it — your existing password still works.

Then run the site:

```bash
npm run dev        # http://localhost:3000
# Studio:          http://localhost:3000/admin/login
```

## How to use it (the owner's loop)

1. Log into `/admin`.
2. Either start a journey (`+ New journey`) or drop photos/videos into the
   **Inbox** while still travelling — no metadata asked.
3. In a journey: upload media, set a cover, mark favourites, tag something
   **Alive**, optionally keep one line of memory, publish when ready.
4. Publishing surfaces the trip on the atlas (its destination flips to BEEN),
   memories, the timeline and the running numbers automatically.
5. Postcards, learnings, people and the Why answer all have their own quiet
   editors.

One photograph can live in a trip, be Alive, and carry a postcard — always the
same row, never a copy.

## Running without a database

With no `DATABASE_URL` set, the public site serves a built-in demo archive
(`lib/archive/demo.ts`, the same content as the seed), so a fresh clone runs
with just `npm install && npm run dev`. The studio needs Supabase keys.

## Performance notes

- The whole published archive is read in one pass (7 queries) into an
  in-memory snapshot (`lib/queries.ts`), reused for 60 s and dropped on every
  studio edit. A page view normally costs zero database round-trips. If a
  reload fails, the last good snapshot keeps being served.
- Images are resized by their host through `lib/image-loader.ts` (Cloudflare
  Workers can't run Next's optimizer), so phones download phone-sized photos.
- three.js loads only when a globe is about to scroll into view, renders only
  while visible, and respects `prefers-reduced-motion`.
- Middleware runs only on `/admin`.

## Security

Never commit `.env` — it is git-ignored. If real keys were ever pushed,
rotate them (Supabase database password, service-role key, anon key).

## Design system notes (previous design)

Tokens live in `tailwind.config.ts`: parchment `#F1EEE6/#EAE6DC/#E7E2D7`,
forest `#17221D/#101813/#1B2520`, ochre `#B56E3A/#C07A43` used sparingly,
moss `#66705A`, ink `#252522`. Motion is transform/opacity-only, driven by one
IntersectionObserver reveal and a scroll-bound hero zoom; every animation dies
under `prefers-reduced-motion`. The atlas renders Been as solid ochre discs and
Next as outlined, faintly restless rings — genuinely different objects.

## Honest limitations (deliberate scope)

- **Video posters/thumbnails** are not auto-generated; videos play muted-inline
  in the studio and via `<video preload="metadata">` publicly. Wire an external
  transcoder later if you want poster frames.
- **Image variants**: responsive sizing/AVIF/WebP comes from `next/image`
  optimization rather than pre-generated variants; original files are stored
  untouched.
- **Location search** searches *your* kept places (no third-party geocoder, no
  API keys). New places can take optional lat/lng in the wizard so the atlas
  pins them correctly.
- The seed's media points at Unsplash-hosted photos so the site feels real on
  day one; replace them by uploading through the studio at any time.

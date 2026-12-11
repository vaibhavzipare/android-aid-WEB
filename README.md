# Android Aid

Paste an Android error (Gradle output, Logcat, stack trace, ADB or emulator message) and get a clear, step-by-step fix.

Android Aid uses a **hybrid diagnosis engine**: errors are first matched against a curated, verified database. Only when no confident match is found is Gemini asked for help, and it only ever sees a sanitized, shortened version of the log.

## Features (Phase 1)

- Landing page, diagnosis page and result page, with copy buttons on every code block and command
- Error library with search, category and severity filters, and 30 seeded errors
- Public, SEO-friendly error pages with metadata, Open Graph images, sitemap and structured data
- Google-only sign-in (no passwords), diagnosis history, saved fixes, "Worked / Did not work" feedback, profile settings
- Guests can diagnose without an account; saving, history and feedback need a login

## Tech stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn-style UI components · Supabase (Postgres, Auth, RLS) · Zod · TanStack Query · Framer Motion · Google Gemini · Vitest · Playwright · GitHub Actions · Vercel

## How diagnosis works

1. **Sanitize** (`lib/diagnosis/sanitize.ts`): removes file paths, usernames, API keys, tokens, passwords and emails; collapses repeated lines; truncates long logs.
2. **Extract signals** (`extract.ts`): category guess, root exception, dependency names, module and key stack frames.
3. **Match** (`match.ts`): exact signature, regex patterns, keyword scoring, category and environment details.
4. **Confidence bands**: 0.90-1.00 exact match, 0.70-0.89 strong match, 0.40-0.69 AI-assisted, below 0.40 asks for more context.
5. **AI fallback** (`gemini.ts`) runs only below 0.70. Its JSON is validated with Zod and clamped to the AI band; invalid output becomes a safe "share more context" message.

Rules are loaded from the `android_errors` and `fixes` tables (cached 5 minutes) and fall back to the bundled seed in `lib/seed/errors.ts` if the database is unavailable.

## Local setup

Requires Node 20+.

```bash
npm install
cp .env.example .env.local      # then fill in the values
```

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/all-in-one.sql` (or the three files in `supabase/migrations/` in order).
3. Put your project URL and anon key in `.env.local`. Put the **service-role key** there too, but only for seeding (see Security).
4. Seed the 30 errors: `npm run seed`
5. Get a free Gemini key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY` (optional: without it, unknown errors get the safe fallback message).
6. Start the app: `npm run dev` and open http://localhost:3000

In Supabase **Authentication -> URL Configuration**, add `http://localhost:3000/auth/callback` as a redirect URL. Then enable the **Google** provider (see "Google sign-in setup" below).

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server | Public anon key (protected by RLS) |
| `NEXT_PUBLIC_SITE_URL` | browser + server | Canonical site URL for sitemap and metadata |
| `GEMINI_API_KEY` | server only | AI fallback (optional) |
| `GEMINI_MODEL` | server only | Defaults to `gemini-2.5-flash` |
| `SUPABASE_SERVICE_ROLE_KEY` | local seeding only | Bypasses RLS. **Do not set on Vercel.** |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Run, build, serve |
| `npm run lint` / `typecheck` | ESLint and TypeScript |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright). Run `npx playwright install chromium` once, and `npm run build` first |
| `npm run verify` | Lint + typecheck + unit tests |
| `npm run seed` | Upsert the 30 curated errors into Supabase |

## Project structure

```
app/                 pages, layouts, route handlers (api/), sitemap, robots, OG images
components/          UI components (components/ui = shadcn-style primitives)
lib/diagnosis/       sanitizer, parsers, matcher, orchestrator, Gemini client, DB loader
lib/seed/errors.ts   the 30 curated errors (validated with Zod at import)
lib/supabase/        browser, server, middleware and service-role clients
supabase/            SQL migrations (schema, RLS, triggers) and all-in-one.sql
tests/unit, e2e      Vitest and Playwright tests
.github/workflows/   CI
```

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. On https://vercel.com choose **Add New -> Project**, import the repo (framework: Next.js is detected automatically).
3. Add environment variables (Production and Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (your final URL, e.g. `https://androidaid.vercel.app`), `GEMINI_API_KEY`, and optionally `GEMINI_MODEL`. Do **not** add the service-role key.
4. Click **Deploy**.
5. In Supabase **Authentication -> URL Configuration** set **Site URL** to your production URL and add `https://YOUR-DOMAIN/auth/callback` to the redirect URLs (add your preview domain pattern too if you test previews).
6. Google login (required): enable the Google provider in Supabase and add the Supabase callback URL it shows to your Google Cloud OAuth client.
7. After the first deploy, submit `https://YOUR-DOMAIN/sitemap.xml` in Google Search Console.

## Security and privacy notes

- Row Level Security is on for every table. Reference data (errors, fixes, categories) is publicly readable and has **no public write policy**. Users can only read, create, update or delete their own diagnoses, feedback, saved fixes and profile.
- Only the **sanitized** log is stored (`raw_input` stays empty). Users can delete their diagnoses from the dashboard.
- Gemini never receives raw logs, paths, usernames or secrets, and only gets the first ~3,500 sanitized characters.
- The service-role key is used only by `npm run seed`. `lib/supabase/admin.ts` is a server-only helper kept for future admin tooling and is not used by any route.
- Security headers (frame blocking, nosniff, referrer policy, HSTS) are set in `next.config.mjs`. A Content-Security-Policy is not set yet.

## Known limitations

- **Rate limiting is in memory.** It works on a single server but is not shared across Vercel's serverless instances. Before public launch, swap `lib/rate-limit.ts` for a shared store such as Upstash Redis (the function signature is already isolated).
- Library search runs in memory over the loaded errors. This is fine for hundreds of errors; move to Postgres full-text search for thousands.
- `android_errors.view_count` exists but is not incremented yet.
- The seeded documentation links and example logs were written by hand; spot-check them before launch and add real logs as test cases over time.
- Phase 1 only: no voting, comments, admin dashboard, plugin or CLI.

## Google sign-in setup

Google is the only login method. Same button signs in existing users and creates accounts for new ones.

1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) -> Create Credentials -> **OAuth client ID** -> Web application.
2. Under **Authorized redirect URIs** add the callback URL shown in Supabase -> Authentication -> Providers -> Google (`https://YOUR-PROJECT.supabase.co/auth/v1/callback`).
3. Copy the Client ID and Client Secret into Supabase -> Authentication -> Providers -> **Google** and enable it.
4. In Supabase -> Authentication -> Providers, you can disable **Email** so password sign-up is impossible server-side too.
5. Supabase -> Authentication -> URL Configuration: add `http://localhost:3000/auth/callback` and your production `/auth/callback` to the redirect URLs.

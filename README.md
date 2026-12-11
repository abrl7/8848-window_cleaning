# Window cleaning website

React (Vite) front end + Express API + PostgreSQL, all in JavaScript.

Plan and sitemap: [docs/sitemap-and-mvp.md](docs/sitemap-and-mvp.md)

```
client/   React app (Vite, React Router, Tailwind CSS)
server/   Express API (pg, helmet, rate limiting) + SQL migrations
shared/   Content and quote validation used by both (site.js, quote.js)
```

## Setup

1. `npm install` (from the project root; installs all three workspaces)
2. Make sure PostgreSQL is running (pgAdmin) and the `window_cleaning` database exists.
3. `cp server/.env.example server/.env` and put your Postgres password into `DATABASE_URL`.
4. `npm run db:migrate`
5. `npm run dev`, then open http://localhost:5173
   - React dev server: port 5173 (forwards `/api` requests to Express)
   - Express API: port 4000

## Scripts (run from the project root)

| Script | What it does |
|---|---|
| `npm run dev` | Runs the API and the React dev server together |
| `npm run build` | Builds the React app into `client/dist` (also regenerates `sitemap.xml`) |
| `npm start` | Production: Express serves the API and the built React app on one port |
| `npm run db:migrate` | Applies new SQL files in `server/migrations` |
| `npm run lint` | Lints the React app |
| `npm test` | Runs the server tests (Node's built-in test runner) |
| `npm run admin:create` | Creates an admin account, or resets its password (asks in the terminal) |
| `npm run db:migrate:prod` | Applies migrations to the **live** database (uses `server/.env.production`) |
| `npm run admin:create:prod` | Creates or resets an admin account in the **live** database |
| `npm run db:backup` | Saves a full copy of the live database to `backups/` (gitignored) |

## Hosting

The site runs on Vercel (private preview for now). Step-by-step setup: [docs/deploy-vercel.md](docs/deploy-vercel.md). `vercel.json` holds the build, routing and security-header settings; `api/index.js` is the backend's entry point there.

## Email

After each quote is saved, the API emails the business (all details, Reply-To set to the customer) and sends the customer a short confirmation. Code: `server/src/email/`.

- **Development:** leave `RESEND_API_KEY` empty and emails are printed in the terminal instead of being sent.
- **Production:** set `RESEND_API_KEY`, `EMAIL_FROM` (an address on a domain verified in Resend) and `BUSINESS_EMAIL` in `server/.env`.

## Admin

Sign in at `/admin` to see quote requests, filter them by status and update each one. There's no public sign-up: create the first account with `npm run admin:create` (after `npm run db:migrate`). Passwords are stored as scrypt hashes; sessions last 12 hours in an HttpOnly cookie.

## API

| Method | Path | |
|---|---|---|
| `GET` | `/api/health` | `{ ok, database }` |
| `POST` | `/api/quotes` | Saves a quote request: `multipart/form-data` with a `data` field (JSON answers) and up to 5 `photos` (8 MB each; JPG, PNG, WebP). Photos are re-encoded and stripped of metadata. 201 on success, 400 with `{ message, errors }` when invalid. Limited to 10 per IP per 15 minutes. |
| `POST` | `/api/admin/login` | `{ email, password }` → sets the session cookie. 401 on wrong login; 5 failed tries per IP per 15 minutes. |
| `POST` | `/api/admin/logout` | Ends the session. |
| `POST` | `/api/estimate` | `{ services, propertyType, storeys, windowCount, scope, extras }` → price range (`kind: price`), `visit` or `incomplete`. Nothing saved. 60 per IP per minute. |
| `GET` | `/api/admin/me` | The signed-in admin, or 401. |
| `GET` | `/api/admin/quotes?status=&page=` | 20 quotes per page, newest first, plus counts per status. Admin only. |
| `GET` | `/api/admin/quotes/:id` | One quote with every field. Admin only. |
| `GET` | `/api/admin/quotes/:id/photos/:photoId` | One customer photo (JPEG). Admin only. |
| `PATCH` | `/api/admin/quotes/:id` | `{ status }`: new, contacted, quoted, won or lost. Admin only. |

## Where things live

- `docs/backend-basics.md`: **reading guide** to the backend concepts used here, with examples from this code.

- `shared/site.js`: business details, services, cities, FAQs. **Every `TODO` must be confirmed before launch.**
- `shared/quote.js`: quote validation (Zod), including the Ontario postal-code check. The browser uses it for instant feedback; the API uses it again before saving.
- `client/src/pages/`: one file per page. `client/src/router.jsx` lists the URLs.
- `server/src/pricing/`: the price list (`rates.js`, **all prices are placeholders to confirm before launch**) and the estimate calculation. Each quote saves the estimate the customer saw.
- `server/src/uploads/`: photo upload checks, re-encoding and storage. Photos are stored in Postgres (`quote_photos.data`), never in a public folder. The browser shrinks them first (`client/src/lib/shrinkPhoto.js`) to fit Vercel's 4.5 MB request limit.
- `server/src/security/rate-limit.js`: rate limiters, with counters shared in Postgres.
- `server/src/routes/quotes.js`: quote endpoint. `server/migrations/`: database changes, applied in name order.

## Adding a database change

Add a new file such as `server/migrations/002_add_photos.sql`, then run `npm run db:migrate`. Never edit a migration that has already run.

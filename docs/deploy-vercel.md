# Hosting 8848 Window Cleaning on Vercel: step by step

This guide puts the site online as a **private preview**: the owner can use it for real (quotes, photos, emails, admin), but search engines are told not to list it, and we don't share the link publicly yet.

You click through each step yourself. Wherever a step creates an account, enters payment details or handles a password or key, **you** do it: never paste those into chat.

**What runs where**

```
Visitor's browser
   │  https://yourdomain.ca
   ▼
Vercel ──► website pages (built React app, served from Vercel's CDN)
   │
   └──► /api/...  ──► our Express app, as a serverless function (api/index.js)
                          │
                          ▼
                     Neon (Postgres): quotes, photos, admin sessions, rate limits
                          │
Resend ◄──────────────────┘  quote emails
```

| Service | What it does for us | Cost now |
|---|---|---|
| **GitHub** | Holds the code. Vercel deploys from it. | Free |
| **Vercel** (Hobby) | Builds and serves the site and API, HTTPS included | Free (personal / non-commercial use only; see the last section) |
| **Neon** | The Postgres database | Free (0.5 GB) |
| **Resend** | Sends the emails | Free (about 3,000 emails a month) |
| Your domain | The web address | Already bought |

Throughout this guide, replace `yourdomain.ca` with your real domain.

---

## Step 1. Push the latest code to GitHub

Vercel deploys whatever is on the `main` branch on GitHub. Every push to `main` makes a new deploy automatically.

```bash
git status
```
Check the list. It must **not** include `.env`, `.env.production`, `server/uploads/` or `backups/` (they're in `.gitignore`). Then commit and push (or ask Claude to commit).

🎓 *Why:* Git is the single source of what's deployed. If a deploy breaks, you can redeploy the previous commit with one click.

---

## Step 2. Create the database on Neon

1. Go to **neon.tech** → **Sign up** (signing in with GitHub is easiest).
2. **Create project**:
   - Name: `8848-window-cleaning`
   - Postgres version: the default (newest).
   - Region: **AWS US East 1 (N. Virginia)**. Vercel runs our API in Washington DC (`iad1`) by default, so this keeps the database a few milliseconds away. A far-away database would add a delay to every query.
3. On the project dashboard, click **Connect**. You'll see a connection string like
   `postgresql://neondb_owner:••••••@ep-xxxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require`
   There's a **Connection pooling** switch:
   - **Pooled** string (switch on, host contains `-pooler`): for **Vercel**.
   - **Direct** string (switch off): for **your laptop** (migrations, admin account, backups).

🎓 *Why two strings?* Vercel may run many short-lived copies of the app, each opening connections. The pooler sits in front of Postgres and shares a small number of real connections between them. Tools like `pg_dump` need a direct connection.

### 2b. Prepare the database from your laptop

Create the file `server/.env.production` (it's gitignored) containing one line, with the **direct** string:

```
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxxx.us-east-1.aws.neon.tech/neondb?sslmode=require
```

Then, from the project folder:

```bash
npm run db:migrate:prod
```
You should see `applied 001_…` through `applied 007_…`. That creates all the tables in Neon. Your local test data is **not** copied: the live database starts empty.

```bash
npm run admin:create:prod
```
Enter the owner's email and a **new** password (at least 12 characters, not the development one). This is the login for `yourdomain.ca/admin`.

🎓 *Why run migrations from the laptop?* Migrations change the database structure. Running them deliberately, before deploying code that needs them, means a deploy never starts with a half-ready database.

---

## Step 3. Create the Vercel project

1. Go to **vercel.com** → **Sign up** → **Hobby** → continue with **GitHub**.
2. **Add New… → Project** → find `8848-window_cleaning` → **Import**. If you don't see it, click **Adjust GitHub App Permissions** and give Vercel access to that repository.
3. On the configure screen:
   - **Framework Preset:** Other. Our `vercel.json` already sets the install and build commands and the output folder.
   - **Root Directory:** leave as `./`
4. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | the **pooled** Neon string |
   | `BUSINESS_EMAIL` | `8848wbcm@gmail.com` |

   (Email settings come in step 6.)
5. Click **Deploy**. The build takes a minute or two. You'll get an address like `8848-window-cleaning.vercel.app`.

🎓 *What "Deploy" did:*
1. Copied the code from GitHub.
2. Ran `npm ci` (install exactly the versions in `package-lock.json`).
3. Ran `npm run build` (the React site, into `client/dist`).
4. Bundled `api/index.js` with everything it imports as a function.
5. Applied the routing and headers in `vercel.json`.

---

## Step 4. Check the deploy

Open each of these on the `.vercel.app` address:

1. `/api/health` → `{"ok":true,"database":"connected"}`. If it says `unreachable`, the `DATABASE_URL` value is wrong.
2. The home page → the 8848 logo and the new design.
3. `/quote` → fill it in with a test request **and a photo**, then send it.
4. `/admin` → sign in with the account from step 2b. The test quote and its photo should be there.
5. In Neon, open **SQL Editor** and run:
   ```sql
   select key, hits from rate_limits;
   ```
   You should see keys like `quotes:203.0.113.25`, which should be **your** public IP address. If every row shows the same strange address instead, the proxy setting is wrong, so tell Claude.

If something fails: Vercel → your project → **Logs** shows the server's error messages. Our code never logs customers' personal details there (chapter 10).

🎓 *Why check the rate-limit keys?* On Vercel every request comes through Vercel's proxy. If the app trusted the wrong address, all visitors would share one counter, and one spammer could lock everyone out.

---

## Step 5. Connect your domain

1. Vercel → project → **Settings → Domains** → add `yourdomain.ca`. Vercel will offer to add `www.yourdomain.ca` too and redirect one to the other. Accept.
2. Vercel shows the **DNS records** to create. Usually that's an `A` record for `yourdomain.ca` and a `CNAME` for `www`. **Use exactly the values Vercel shows.**
3. Sign in where you bought the domain → **DNS settings** → add those records. Delete any old `A` or `CNAME` records for the same names (often a "parked page" record).
4. Back in Vercel, wait for both domains to show **Valid Configuration**. This usually takes minutes; occasionally it takes up to a day.
5. Vercel then gets an HTTPS certificate automatically. Open `https://yourdomain.ca` and check for the padlock.

🎓 *What DNS is:* the internet's phone book. An `A` record says "this name lives at this IP address". A `CNAME` says "this name is an alias of that name". Your registrar runs the phone book for your domain, so that's where the records go.

---

## Step 6. Email from your domain (Resend)

Without this, Resend can only send to the email address of your Resend account, so **customers won't get their confirmation emails**.

1. Go to **resend.com** → sign up.
2. **Domains → Add Domain** → `yourdomain.ca` → region: the default.
3. Resend shows several DNS records (`TXT` records for SPF and DKIM, and an `MX` record). Add each one at your registrar exactly as shown. These records don't affect the website.
4. Click **Verify**. Wait until the domain shows **Verified**.
5. **API Keys → Create API Key**: permission **Sending access**, domain `yourdomain.ca`. Copy the key. Resend only shows it once.
6. In Vercel → **Settings → Environment Variables**, add:

   | Name | Value |
   |---|---|
   | `RESEND_API_KEY` | the key from step 5 |
   | `EMAIL_FROM` | `8848 Window Cleaning <quotes@yourdomain.ca>` |

7. **Deployments** → the latest one → **⋯ → Redeploy**. Settings only take effect on a new deploy.
8. Send another test quote using an email address you can check. The owner's Gmail should get the alert, and you should get the confirmation. Reply to the confirmation: the reply should go to `8848wbcm@gmail.com`.

🎓 *Why the DNS records?* Anyone can write "from: quotes@yourdomain.ca" on an email. **SPF** lists which servers may send for your domain. **DKIM** adds a signature that only Resend can make with your domain's key. Gmail checks both, and emails that fail land in spam or get rejected.

`quotes@yourdomain.ca` doesn't need a real inbox. Our emails set **Reply-To** to the business Gmail, so replies end up there.

---

## Step 7. Backups

Take a backup now, and then **every week** (put it in your calendar):

```bash
npm run db:backup
```
This saves `backups/8848-<date>.dump`, a full copy of the live database. It uses the direct string in `server/.env.production`.

**Prove it works once** by restoring it into a throwaway local database:
```bash
createdb restore_test
```
```bash
pg_restore --no-owner --dbname=restore_test backups/8848-<date>.dump
```
```bash
psql restore_test -c "select count(*) from quote_requests"
```
```bash
dropdb restore_test
```

Neon's free plan can also roll the database back to an earlier moment within a short window (Neon → **Backup & Restore**). That's useful for "I just broke something".

---

## Day-to-day

- **Change the site:** push to `main` and Vercel redeploys within a couple of minutes. Pushes to other branches get their own *preview* address, which is protected by a Vercel login, so you can try a change before it goes live.
- **Undo a bad deploy:** Vercel → **Deployments** → pick the last good one → **⋯ → Promote to Production**.
- **New database change (migration):** run `npm run db:migrate:prod` **before** pushing the code that needs it.
- **Watch the free limits:** Neon → **Usage** (storage 0.5 GB). Customer photos are the main thing that grows.

---

## Before the commercial launch

The site stays a private preview until these are done:

- [ ] **Hosting plan.** Vercel's Terms allow the free Hobby plan only for "personal or non-commercial use". Before advertising the site: move to Vercel Pro, or another host.
- [ ] **Let search engines in.** Remove the `X-Robots-Tag: noindex` header from `vercel.json`, and switch `example.com` to the real domain in `sitemap.xml`, `robots.txt`, `index.html` and `shared/site.js`.
- [ ] **Prerender pages** so Google reads them reliably.
- [ ] **Real prices** in `server/src/pricing/rates.js` (and change `PRICING_VERSION`).
- [ ] **Confirm or remove the claims:** insured, WSIB, heights training, streak-free guarantee, 2-hour quotes.
- [ ] **Service areas** list, **About** story, and a **privacy policy** review (note that the data is stored in the US with Neon and Vercel).

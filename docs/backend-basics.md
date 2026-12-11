# Backend Basics: a reading guide built from our window cleaning site

Each chapter covers one topic. It explains the idea in plain words, then shows **where it lives in our project**, with the real code. At the end of each chapter: common mistakes, and a few questions to check yourself.

New chapters are added as we build each feature.

| # | Topic | Added in |
|---|---|---|
| 1 | [How a request travels through the backend](#1-how-a-request-travels-through-the-backend) | Setup |
| 2 | [Never trust input: validation](#2-never-trust-input-validation) | Quote form |
| 3 | [SQL injection and parameterized queries](#3-sql-injection-and-parameterized-queries) | Quote form |
| 4 | [Database migrations](#4-database-migrations) | Setup |
| 5 | [Stopping abuse: rate limits and honeypots](#5-stopping-abuse-rate-limits-and-honeypots) | Quote form |
| 6 | [Errors: status codes and not leaking secrets](#6-errors-status-codes-and-not-leaking-secrets) | Quote form |
| 7 | [Secrets and environment variables](#7-secrets-and-environment-variables) | Step 1: Email |
| 8 | [Calling other services safely](#8-calling-other-services-safely) | Step 1: Email |
| 9 | [Escaping output and injection attacks](#9-escaping-output-and-injection-attacks) | Step 1: Email |
| 10 | [Logging without personal data](#10-logging-without-personal-data) | Step 1: Email |
| 11 | [Automated tests](#11-automated-tests) | Step 1: Email |
| 12 | [Authentication part 1: storing passwords](#12-authentication-part-1-storing-passwords) | Step 2: Admin login |
| 13 | [Authentication part 2: sessions and cookies](#13-authentication-part-2-sessions-and-cookies) | Step 2: Admin login |
| 14 | [Protecting routes and common login attacks](#14-protecting-routes-and-common-login-attacks) | Step 2: Admin login |
| 15 | [Designing an API: REST, methods and URLs](#15-designing-an-api-rest-methods-and-urls) | Step 3: Dashboard |
| 16 | [Authorization: deny by default, and mass assignment](#16-authorization-deny-by-default-and-mass-assignment) | Step 3: Dashboard |
| 17 | [Pagination and filtering](#17-pagination-and-filtering) | Step 3: Dashboard |
| 18 | [Defence in depth: database constraints and indexes](#18-defence-in-depth-database-constraints-and-indexes) | Step 3: Dashboard |
| 19 | [File uploads: how they travel and why limits matter](#19-file-uploads-how-they-travel-and-why-limits-matter) | Step 4: Photo uploads |
| 20 | [Never trust a file](#20-never-trust-a-file) | Step 4: Photo uploads |
| 21 | [Storing and serving private files](#21-storing-and-serving-private-files) | Step 4: Photo uploads |
| 22 | [The server is the source of truth](#22-the-server-is-the-source-of-truth) | Step 5: Price estimator |
| 23 | [Business logic as pure functions, and money in cents](#23-business-logic-as-pure-functions-and-money-in-cents) | Step 5: Price estimator |
| 24 | [Talking to the API efficiently: debounce and cancel](#24-talking-to-the-api-efficiently-debounce-and-cancel) | Step 5: Price estimator |
| 25 | [Serverless: no disk, no shared memory, no "later"](#25-serverless-no-disk-no-shared-memory-no-later) | Step 6: Going live |
| 26 | [Environments, platform limits and production settings](#26-environments-platform-limits-and-production-settings) | Step 6: Going live |
| 27 | [Backups you have actually restored](#27-backups-you-have-actually-restored) | Step 6: Going live |
| — | [Glossary](#glossary) | |

---

## 1. How a request travels through the backend

**The idea.** The browser (React) and the server (Express) are two separate programs. They talk over HTTP: the browser sends a **request** (method + URL + headers + body), and the server sends back a **response** (status code + headers + body). Our API speaks JSON.

Inside Express, a request passes through a line of functions called **middleware**. Each one can look at the request, change it, answer it, or pass it on with `next()`. Order matters: they run top to bottom.

**In our project:** [server/src/app.js](../server/src/app.js)

```js
app.use(helmet());                          // 1. add security headers to every response
app.use(express.json({ limit: "20kb" }));   // 2. turn the JSON body into req.body (max 20 KB)
app.use("/api/quotes", quotesRouter);       // 3. quote routes
app.use("/api/admin", adminRouter);         // 4. admin routes
app.use("/api", (_req, res) => res.status(404).json({ message: "Not found" })); // 5. nothing matched
app.use((err, _req, res, _next) => { ... }); // 6. error handler (has 4 arguments)
```

A quote submission goes: `POST /api/quotes` → helmet → JSON parser → `quotesRouter` → rate limiter → our handler → database → response `201`.

During development, Vite (port 5173) forwards any `/api/...` request to Express (port 4000). See `proxy` in [client/vite.config.js](../client/vite.config.js). So the browser thinks it's one site.

**Common mistakes**
- Putting middleware in the wrong order (for example, a route registered *before* the JSON parser gets `req.body === undefined`).
- Forgetting to answer: if a handler never calls `res.json()` or `next()`, the request hangs.

**Check yourself**
1. What does `next()` do?
2. Why does the 404 handler come *after* the routers?

---

## 2. Never trust input: validation

**The idea.** Anything that arrives from outside (form fields, URL parameters, headers, cookies) can be *anything*. Someone can skip your React form completely and send a request with curl. So the **server must check everything**, every time. Checking in the browser only makes the form friendlier; it is not security.

**Decision: Zod, shared by both sides.** We write the rules once in [shared/quote.js](../shared/quote.js) and use them in the browser (instant error messages) *and* on the server (the real gate). Alternatives: hand-written `if` checks (easy to forget one), or Joi/Yup (fine, but Zod is smaller and works the same in both places).

**In our project:**

```js
// shared/quote.js: the rules
postalCode: z.string({ error: "Enter your postal code." }).trim()
  .regex(ontarioPostal, "Enter an Ontario postal code, like M5V 2T6."),

// server/src/routes/quotes.js: the gate
const parsed = quoteSchema.safeParse(body);
if (!parsed.success) {
  return res.status(400).json({ message: "Some details need fixing.", errors: fieldErrors(parsed.error) });
}
const q = parsed.data; // from here on, only use the cleaned data
```

Two habits worth copying:
- **Allow-lists over block-lists.** `services` must be one of *our* slugs (`z.enum(...)`). We don't try to list every bad value; we only accept known good ones.
- **Limit sizes.** `express.json({ limit: "20kb" })` and `.max(...)` on strings stop someone sending huge payloads.

**Common mistakes**
- Validating only in the browser.
- Using `req.body` after validating instead of `parsed.data` (the raw body may still contain extra, unchecked fields).

**Check yourself**
1. If the React form already validates, why validate again on the server?
2. What's the difference between an allow-list and a block-list?

---

## 3. SQL injection and parameterized queries

**The idea.** If you build SQL by gluing strings together, a user can type SQL into a form field and change your query.

```js
// ❌ NEVER do this
pool.query(`select * from admin_users where email = '${email}'`);
// If email is   ' or '1'='1   the query returns every user.
```

**The fix:** send the SQL and the values *separately*. Postgres treats `$1`, `$2`… as plain values, never as SQL code.

**In our project:** every query uses placeholders. From [server/src/routes/admin.js](../server/src/routes/admin.js):

```js
pool.query("select id, email, password_hash from admin_users where email = $1", [email]);
```

**Decision: plain `pg` with SQL instead of an ORM** (Prisma, Sequelize). An ORM writes SQL for you. For a small app, writing SQL yourself teaches you what the database is actually doing, and there's less magic to debug. Placeholders give the same injection protection an ORM would.

**Check yourself**
1. Why is `$1` safe when `'${email}'` isn't?

---

## 4. Database migrations

**The idea.** The database's structure (tables, columns) changes as the app grows. A **migration** is a numbered SQL file describing one change. A runner applies the ones that haven't run yet and records them, so every computer (yours, the live server) ends up with the same structure.

**In our project:**
- Files: [server/migrations/](../server/migrations), e.g. `001_create_quote_requests.sql`, `002_create_admin_auth.sql`
- Runner: [server/src/migrate.js](../server/src/migrate.js), run with `npm run db:migrate`
- It keeps a `schema_migrations` table listing applied files, and runs each file in a **transaction** (all of it succeeds, or none of it is applied).

**Rules**
- Never edit a migration that has already run somewhere. Add a new numbered file instead.
- Never put secrets or real customer data in migrations.

**Check yourself**
1. What happens if migration 003 fails halfway?
2. Why not just change the table by hand in pgAdmin?

---

## 5. Stopping abuse: rate limits and honeypots

**The idea.** Public endpoints get hit by bots. Two cheap defences:

- **Rate limiting:** cap how many requests one IP address can make in a time window. Returns status `429 Too Many Requests` after that.
- **Honeypot:** a form field hidden from humans. Bots fill in every field; if it's filled, we pretend it worked and save nothing.

**In our project:**

```js
// server/src/routes/quotes.js
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, ... });   // 10 per 15 min per IP

if (body.company_website) return res.status(201).json({ ok: true });       // honeypot: fake success
```

The login route has a stricter limiter: 5 *failed* attempts per 15 minutes (chapter 14).

`app.set("trust proxy", 1)` in production matters: behind a hosting provider's proxy, every request seems to come from the proxy's IP. This setting tells Express to read the real visitor IP from the proxy's header.

**Decision:** honeypot instead of a CAPTCHA, because CAPTCHAs annoy real customers. If spam becomes a problem later, we can add Cloudflare Turnstile.

**Check yourself**
1. Why do we answer `201` to bots instead of `400`?

---

## 6. Errors: status codes and not leaking secrets

**The idea.** Status codes tell the client what happened:

| Code | Meaning | Where we use it |
|---|---|---|
| 200 / 201 | OK / Created | login, new quote |
| 400 | Your request is wrong | validation failed |
| 401 | Not signed in / wrong login | `/api/admin/me` without a session |
| 404 | Doesn't exist | unknown `/api/...` URL |
| 413 | Too large | body over 20 KB |
| 415 | Wrong content type | non-JSON sent to admin API |
| 429 | Too many requests | rate limiter |
| 500 | Our fault | database down |

**Never send internal details** (stack traces, SQL errors) to the browser: they reveal how your system works. Log them on the server; send the user a friendly message.

```js
// server/src/app.js: last middleware
console.error(err);
res.status(500).json({ message: "Something went wrong on our side." });
```

Also: `app.disable("x-powered-by")` stops advertising "Express" in every response.

---

## 7. Secrets and environment variables

**The idea.** A secret is anything that grants access: database passwords, API keys. Secrets must never be written in code, because code gets copied, shared and pushed to GitHub.

Instead, they live in **environment variables**, set outside the code:
- In development: `server/.env` (listed in `.gitignore`, so git never commits it).
- In production: the hosting provider's settings page.
- `server/.env.example` lists the *names* with blank values, so others know what to set.

**In our project:** [server/src/config.js](../server/src/config.js) is the *one* place that reads them:

```js
export const config = {
  email: {
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    ...
```

**The golden rule:** code under `client/` is downloaded by every visitor, so it must **never** contain a secret. Only the server knows secrets.

**Common mistakes**
- Committing `.env` "just once" (it stays in git history forever; you'd need to change the secret).
- Printing secrets in logs or error messages.

**Check yourself**
1. Why can't the Resend key go in a React component?
2. What should you do if a secret is accidentally pushed to GitHub?

---

## 8. Calling other services safely

**The idea.** When your server calls another company's API (email, payments, maps), that service can be slow, down, or reject you. Plan for it:

1. **Timeouts:** never wait forever.
2. **Decide what a failure means:** is it fatal, or can we continue?
3. **Don't make the user wait for things they don't need.**

**In our project:** [server/src/email/send.js](../server/src/email/send.js) and [notify.js](../server/src/email/notify.js)

```js
// a 10-second limit on the call to Resend
signal: AbortSignal.timeout(10_000),

// in routes/quotes.js: save first, reply right away, send emails in the background
notifyNewQuote(q, id);              // not awaited on purpose
return res.status(201).json({ ok: true, id });

// in notify.js: one email failing doesn't stop the other
const results = await Promise.allSettled([ sendEmail(...), sendEmail(...) ]);
```

**Decisions**
- **Resend** over SendGrid/Mailgun (more setup) or Gmail SMTP (poor deliverability and low limits for business email).
- **Plain `fetch`** instead of Resend's library: one HTTP call, no extra dependency, and you can see exactly what's sent.
- **Fire-and-forget**: simple. Weakness: a server crash mid-send loses that email. The fix, when needed, is an "outbox" table with retries.
- **Dev mode prints emails to the terminal** when no API key is set, so you can build without an account and nobody gets real emails by accident.

---

## 9. Escaping output and injection attacks

**The idea.** "Injection" means user text gets treated as *code* by something downstream. The fix is always the same: when putting user text into another language (HTML, SQL, email headers), **escape** it or keep it separate.

| Where user text goes | Attack | Our defence |
|---|---|---|
| SQL | SQL injection | `$1` placeholders (chapter 3) |
| HTML (emails, pages) | HTML injection / XSS | `escapeHtml()`; React escapes automatically |
| Email subject | Header injection (`\r\nBcc: victim@…`) | strip line breaks |
| Email to an address *they* typed | Spam relay | customer email contains no user text |

**In our project:** [server/src/email/templates.js](../server/src/email/templates.js)

```js
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
```

So `<b>bold?</b>` typed in the notes appears as text, not bold. And because anyone can type *anyone's* email address into the quote form, the confirmation email repeats **only text we wrote**. Otherwise spammers could use our server to deliver their messages.

**Check yourself**
1. Why does React not need `escapeHtml`, but our email template does?
2. What is a spam relay?

---

## 10. Logging without personal data

**The idea.** Logs are read by more people and kept in more places than the database (hosting dashboards, error trackers). Don't put names, emails, phone numbers or passwords in them. Log an **id** you can look up instead.

```js
// server/src/email/notify.js
console.error(`Quote #${id}: ${labels[i]} email failed: ${r.reason?.message}`);
```

Ontario businesses fall under Canada's privacy law (PIPEDA), which expects you to protect customer data. Keeping it out of logs is an easy win.

---

## 11. Automated tests

**The idea.** A test is code that runs your code and checks the result. Run them after every change to catch things you broke without noticing.

**Decision:** Node's built-in runner (`node --test`) instead of Jest/Vitest: nothing to install.

**In our project:** [server/test/](../server/test). Run with `npm test`.

```js
test("a wrong password does not verify", async () => {
  const hash = await hashPassword("correct horse battery");
  assert.equal(await verifyPassword("correct horse batterY", hash), false);
});
```

Good tests check the *security promises*: "user HTML is escaped", "the confirmation never echoes user text", "a wrong password fails".

---

## 12. Authentication part 1: storing passwords

**Authentication** = proving who you are (login). **Authorization** = what you're allowed to do (chapter 14).

**The idea.** Never store passwords. Store a **hash**: the output of a one-way function. At login, hash what they typed and compare. If the database leaks, attackers get hashes, not passwords.

But ordinary hashes (SHA-256) are too *fast*: a graphics card can try billions of guesses per second. Password hashing uses deliberately **slow** functions, plus a **salt**:
- **Slow** (scrypt, bcrypt, Argon2): each guess costs real time and memory.
- **Salt:** random bytes mixed in per password, so two people with the same password get different hashes, and precomputed tables of common passwords are useless.

**Decision: scrypt, built into Node.** Alternatives: bcrypt (needs a package, limits passwords to 72 bytes) or Argon2 (the newest recommendation, but needs a native package that can be fiddly to install). scrypt is strong, recommended by OWASP, and needs no install.

**In our project:** [server/src/auth/password.js](../server/src/auth/password.js)

```js
const salt = randomBytes(16);
const hash = await scryptAsync(password, salt, 64, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
// stored as:  scrypt$32768$8$1$<salt>$<hash>
```

The settings are stored *with* the hash, so we can raise the cost later without breaking old passwords.

Comparing uses `timingSafeEqual`, which always takes the same time. A normal `===` stops at the first different byte, and an attacker measuring response times could learn something.

**Creating an admin:** there's no public sign-up page. The owner runs:

```bash
npm run admin:create
```

It asks for email and password in the terminal (hidden while typing), requires 12+ characters, and saves only the hash. Running it again with the same email **resets** the password and signs out all that admin's sessions.

**Common mistakes**
- Storing plain or "encrypted" passwords (encryption can be reversed; hashing can't).
- Using MD5/SHA-1/SHA-256 alone for passwords.
- Putting passwords in code, `.env`, or command-line arguments (they stay in shell history).

**Check yourself**
1. What's the difference between hashing and encryption?
2. What does a salt protect against?
3. Why do we *want* password hashing to be slow?

---

## 13. Authentication part 2: sessions and cookies

**The idea.** HTTP forgets you between requests. After login, the server gives the browser a **token**, and the browser sends it back with every request. Then the server knows "this is the admin".

**Decision: server-side sessions in a cookie, not JWT.**

| | Session (what we use) | JWT |
|---|---|---|
| What the browser holds | random token | signed data (user id, expiry) |
| Server checks | looks the token up in the database | checks the signature, no lookup |
| Log out / revoke | delete the row: instant | hard: token stays valid until it expires |
| Good for | one website, one server | many services that can't share a database |

We have one site and one database, so sessions are simpler *and* safer. JWTs are often overused in tutorials.

**In our project:** [server/src/auth/sessions.js](../server/src/auth/sessions.js)

```js
const token = randomBytes(32).toString("base64url");     // 256 random bits: unguessable
await pool.query("insert into admin_sessions (token_hash, user_id, expires_at) values ($1, $2, $3)",
  [sha256(token), userId, expiresAt]);                     // store only the HASH of the token
```

Why hash the token? If the database leaks, the stored hashes can't be used as cookies. (A fast SHA-256 is fine here because the token is random, not a human-chosen password.)

Sessions expire after **12 hours**. Logging out deletes the row.

**The cookie flags** ([server/src/routes/admin.js](../server/src/routes/admin.js)) do a lot of the security work:

```js
const cookieOptions = {
  httpOnly: true,         // page JavaScript can't read it, so an XSS bug can't steal it
  secure: config.isProd,  // only sent over HTTPS (on in production)
  sameSite: "strict",     // not sent on requests started by other websites
  path: "/api/admin",     // only sent to admin endpoints
};
```

You can see `httpOnly` working: on the admin page, `document.cookie` in the browser console returns an empty string.

**Decision: cookie, not localStorage.** Tokens in `localStorage` can be read by any script on the page, so one XSS bug leaks them. HttpOnly cookies can't be read by scripts at all.

**Check yourself**
1. Why is it easy to log someone out with sessions but hard with JWT?
2. What does each cookie flag protect against?
3. Why store a hash of the session token instead of the token itself?

---

## 14. Protecting routes and common login attacks

**Authorization: checking on every request.** Middleware sits in front of protected routes:

```js
// server/src/auth/require-admin.js
export async function requireAdmin(req, res, next) {
  const admin = await findSessionUser(readCookie(req, SESSION_COOKIE));
  if (!admin) return res.status(401).json({ message: "Please sign in." });
  req.admin = admin;
  next();
}

// usage
adminRouter.get("/me", requireAdmin, (req, res) => res.json({ email: req.admin.email }));
```

**Hiding a page in React is not security.** Our `/admin` page redirects to login if `/api/admin/me` says 401, but that's only convenience. Anyone can read React code. The real lock is `requireAdmin` on the **server**, on every admin API route.

**Login attacks and our defences**

| Attack | What it is | Our defence |
|---|---|---|
| Brute force | trying thousands of passwords | 5 failed logins per 15 min per IP; slow scrypt |
| User enumeration | learning which emails have accounts | same message for wrong email or wrong password; a dummy hash so both take the same time |
| CSRF (cross-site request forgery) | another website making *your* browser send a request to our API | `SameSite=Strict` cookie; admin API accepts only JSON (another site's form can't send JSON without our permission) |
| Session theft by XSS | script reads the token | `HttpOnly` cookie |
| Stolen session after password change | old sessions keep working | `admin:create` deletes all sessions when a password is reset |
| Cached private pages | browser or proxy stores admin data | `Cache-Control: no-store` on admin responses |
| Huge password DoS | 10 MB "password" makes hashing slow | password max 200 characters |

Also: `/admin` is listed in `robots.txt` and the pages are `noindex`, so search engines don't show them. That's tidiness, not security; the admin URL being known is fine because the server checks every request.

**Check yourself**
1. Why does `/api/admin/login` say "Email or password is incorrect" instead of "No account with that email"?
2. If someone deletes the redirect code from React, can they see admin data? Why not?
3. What is CSRF, and which two things block it here?

---

## 15. Designing an API: REST, methods and URLs

**The idea.** A common, predictable way to design an API is **REST**: URLs name *things* (resources), and the HTTP **method** says what to do with them.

| Method | Meaning | Our dashboard |
|---|---|---|
| `GET` | read (never changes anything) | `GET /api/admin/quotes`: the list. `GET /api/admin/quotes/7`: one quote |
| `POST` | create / do an action | `POST /api/quotes`: new quote. `POST /api/admin/login` |
| `PATCH` | change *part* of a thing | `PATCH /api/admin/quotes/7` with `{ "status": "won" }` |
| `PUT` | replace the whole thing | (not used) |
| `DELETE` | remove it | (not used: we keep quotes, "lost" is a status) |

Three parts of a request carry data, and each must be validated:
- **Path parameter:** `/quotes/:id`, so `req.params.id`.
- **Query string:** `?status=new&page=2`, so `req.query`. Use it for filters, sorting and pages.
- **Body:** JSON, so `req.body`. Use it for the data being saved.

**Rule:** a `GET` must never change data. Browsers, link previews and crawlers fetch GET URLs freely.

**In our project:** [server/src/routes/admin-quotes.js](../server/src/routes/admin-quotes.js)

**Decision: no DELETE endpoint.** Deleted customer requests can't be recovered, and a mistaken click would lose a lead. Marking a quote "lost" keeps the history. (PIPEDA does require deleting personal data you no longer need, so a cleanup feature for old quotes is a good idea later.)

**Check yourself**
1. Why is `GET /api/admin/quotes/7/delete` a bad design?
2. Where would you put a "sort by city" option: path, query or body?

---

## 16. Authorization: deny by default, and mass assignment

**Deny by default.** Instead of remembering to add `requireAdmin` to each route, put it on the *whole router*. Any route added to that file later is protected automatically: forgetting is no longer possible.

```js
// server/src/routes/admin-quotes.js
export const adminQuotesRouter = Router();
adminQuotesRouter.use(requireAdmin);    // every route below needs a signed-in admin
adminQuotesRouter.get("/", ...);
adminQuotesRouter.get("/:id", ...);
adminQuotesRouter.patch("/:id", ...);
```

We tested this: all three routes return `401` without a session cookie.

**Mass assignment.** A tempting shortcut is copying the whole request body into the database ("update every field they sent"). Then anyone can send extra fields such as `{ "status": "won", "email": "attacker@evil.com" }` and change columns you never meant to be editable. Defence: **name exactly which fields can change.**

```js
const body = quoteStatusUpdate.safeParse(req.body);   // Zod keeps only { status }, extra keys dropped
await pool.query("update quote_requests set status = $1, updated_at = now() where id = $2 returning *",
  [body.data.status, id.data]);
```

We tested this too: sending `name: "HACKED"` changed only the status.

**Related: IDOR** (Insecure Direct Object Reference) means changing `/quotes/7` to `/quotes/8` and seeing someone else's data. Here every admin is allowed to see every quote, so it isn't a risk *yet*. If we ever add customer accounts, each query must also check ownership: `where id = $1 and customer_id = $2`.

**Check yourself**
1. Why is `router.use(requireAdmin)` safer than adding it to each route?
2. What's mass assignment, and what line of our code prevents it?

---

## 17. Pagination and filtering

**The idea.** Never return a whole table: it gets slower every month and can crash the browser. Return one **page** at a time.

**Decision: offset pagination** (`limit 20 offset 40` = page 3).

| | Offset (what we use) | Keyset / cursor |
|---|---|---|
| How | skip N rows | "rows older than the last one I saw" |
| Jump to page 7 | easy | not possible |
| Speed on huge tables | slows down (must skip rows) | stays fast |
| Good for | admin lists, thousands of rows | infinite scroll, millions of rows |

A window cleaning business will have thousands of quotes, not millions, so offset is simpler and fine.

```js
const { rows } = await pool.query(
  `select ${listColumns} from quote_requests
    where ($1::text is null or status = $1)       -- filter only if a status was given
    order by created_at desc, id desc             -- id breaks ties, so the order is stable
    limit $2 offset $3`,
  [status ?? null, PAGE_SIZE, (page - 1) * PAGE_SIZE]);
```

Things worth noticing:
- **Validate query strings like any other input.** Everything in a URL is text, so `z.coerce.number()` turns `"2"` into `2`, and `.min(1)` rejects `page=-1`. `?status=new' or 1=1--` is rejected with `400` before it ever reaches SQL ([shared/admin.js](../shared/admin.js)).
- **Bad ids return 404, not 500.** Without validation, `/quotes/abc` would reach Postgres, fail, and look like a server crash.
- **The list returns only the columns it shows** (no email, phone, notes). Send less personal data over the wire when you don't need it.
- **The filter and page live in the URL** (`/admin?status=new&page=2`), so refresh and the Back button keep your place, and you can bookmark "new quotes".
- `ORDER BY` columns **can't** use `$1` placeholders. If we ever let users pick the sort column, map their choice through an allow-list: `{ newest: "created_at desc", city: "city asc" }[choice]`.

**Check yourself**
1. Why add `id desc` after `created_at desc`?
2. What would happen with `limit 20 offset ${req.query.page}` (no validation)?

---

## 18. Defence in depth: database constraints and indexes

**Defence in depth** means more than one layer of protection, so one mistake doesn't break everything. Our status field is checked three times:

1. **React:** the dropdown only offers valid statuses (convenience).
2. **API:** Zod rejects anything else (the real gate).
3. **Database:** a `check` constraint refuses invalid values, even from a buggy script or a manual SQL edit.

```sql
-- server/migrations/003_quote_status_rules.sql
alter table quote_requests
  add constraint quote_requests_status_check
  check (status in ('new', 'contacted', 'quoted', 'won', 'lost'));
```

Tested: `update quote_requests set status = 'deleted'` → *violates check constraint*.

Other useful constraints you've already met: `not null`, `unique` (admin emails), `references ... on delete cascade` (sessions belong to a user).

**Indexes.** An index is like a book's index: Postgres can jump straight to matching rows instead of reading the whole table. The dashboard asks "status = X, newest first", so we index exactly that:

```sql
create index if not exists quote_requests_status_created_at_idx on quote_requests (status, created_at desc);
```

Indexes speed up reads but slightly slow down writes and use disk, so add them for queries you actually run, not "just in case".

**Check yourself**
1. If the API already validates status, why add a database constraint?
2. Which queries in our app benefit from the `(status, created_at desc)` index?

---

## 19. File uploads: how they travel and why limits matter

**The idea.** JSON can't carry files. Forms with files are sent as **`multipart/form-data`**: the body is split into *parts*, each with its own headers: some are text fields, some are files.

```js
// client/src/pages/Quote.jsx
const body = new FormData();
body.append("data", JSON.stringify(data));          // the answers, as JSON in one text part
photos.forEach((file) => body.append("photos", file)); // each photo is a file part
await fetch("/api/quotes", { method: "POST", body }); // no Content-Type: the browser adds it with the "boundary"
```

**Decision: multer** to read multipart on the server. It's the standard Express choice. Alternatives: `busboy` (what multer uses underneath, lower level) or `formidable`.

**Limits are the most important part.** Without them, one request could send gigabytes and fill your memory or disk. [server/src/uploads/receive.js](../server/src/uploads/receive.js):

```js
multer({
  storage: multer.memoryStorage(),  // keep files in memory until checked; nothing touches disk yet
  limits: { files: 5, fileSize: 8 * 1024 * 1024, fields: 5, fieldSize: 100 * 1024, parts: 10 },
})
```

Worst case per request: 5 × 8 MB = 40 MB of memory. Together with the rate limit (10 requests per 15 minutes per IP), that's acceptable for us. A busier site would stream uploads to disk or straight to cloud storage instead of holding them in memory.

**Order matters:** `quotesRouter.post("/", limiter, receivePhotos, handler)`. The rate limiter runs *first*, so a blocked client can't make us read their upload.

**The browser checks too** ([PhotoPicker.jsx](../client/src/components/PhotoPicker.jsx)): size, count, "is it an image". That's only for friendly messages; anyone can bypass it.

**Check yourself**
1. Why can't we send photos inside our JSON body?
2. What could happen without `fileSize` and `files` limits?

---

## 20. Never trust a file

An uploaded file is user input, just bigger and harder to inspect. Everything about it can lie:

| What the browser sends | Can it lie? | What we do |
|---|---|---|
| File name `photo.jpg` | Yes: it could be `../../server/.env` | Ignore it. We name files ourselves with a random UUID |
| Type `image/jpeg` | Yes: it's just a label | Ignore it. Look at the actual bytes |
| The bytes | Could be a script, a PDF, a "bomb" | Decode them as an image and **re-encode** |

**Decision: re-encode every photo with `sharp`.** [server/src/uploads/process.js](../server/src/uploads/process.js)

```js
image = sharp(buffer, { limitInputPixels: 50_000_000, failOn: "error" });
const { format } = await image.metadata();               // judged by the content, not the name
if (!ALLOWED_FORMATS.has(format)) throw new PhotoError(); // jpeg, png, webp, heif only

await image.rotate()                                      // keep "which way is up"
  .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
  .jpeg({ quality: 82, mozjpeg: true })                   // a brand-new JPEG: only the pixels survive
  .toBuffer();
```

Re-encoding does several jobs at once:
- **Proves it's an image.** A text file renamed `.jpg` fails to decode. (Tested.)
- **Blocks SVG.** SVG is a text format that can contain `<script>`. If we served one, the script could run on our domain. Not on the allow-list. (Tested.)
- **Removes metadata (EXIF).** Phone photos often contain the **GPS location** where they were taken: the customer's home address, embedded in the file. sharp drops it by default. (Tested: input had GPS, output has no EXIF.) This is also a privacy (PIPEDA) win: don't keep personal data you don't need.
- **Drops hidden extras.** Files can carry other data after the image ("polyglot" files). Only pixels come out.
- **Smaller files.** A 5 MB phone photo becomes about 300 KB at 2000 px: plenty for quoting.

**Decompression bombs.** A PNG of 100 million black pixels compresses to about 100 KB, but opening it needs about 300 MB of memory. A few of those at once could crash the server. `limitInputPixels: 50_000_000` makes sharp refuse before decoding. (Tested with a 97 KB, 10,000 × 10,000 file.)

**Check yourself**
1. Why don't we trust the `Content-Type` the browser sends with a file?
2. What private information can be hidden inside a phone photo?
3. Why is SVG dangerous when other images aren't?

---

## 21. Storing and serving private files

**Where do the files go?**

| Option | Good | Bad |
|---|---|---|
| **Local disk** (what we use now) | simplest, free, fast | many hosts wipe the disk on every deploy; doesn't work with 2+ servers |
| **Cloud storage** (S3, Cloudflare R2) | durable, cheap, scales | an account, keys and one more service |
| **In Postgres** (`bytea` column) | one backup covers everything | makes the database big and slow to back up |

We use local disk for development, **behind a small module** ([storage.js](../server/src/uploads/storage.js)) with just `savePhoto`, `deletePhoto` and `photoPath`. When we deploy (step 6), we can switch to R2/S3 by changing only that file. Hiding a decision behind a small interface like this keeps it cheap to change later.

**Never let the user choose the path.** File names are `<random uuid>.jpg`, made by us. The UUID comes from our database row, not the URL. We tested `../../../.env` as an upload name (ignored) and `..%2F..%2F.env` in the URL (404). Writes use `flag: "wx"`, so a file is never overwritten.

**Keep the database and the disk in step.** A quote with photos is saved like this:
1. Check and clean every photo first (no files written yet).
2. Write the files.
3. In **one transaction**, insert the quote and its photo rows.
4. If anything fails: roll back, and delete the files we just wrote.

So we never end up with half a quote, or orphan files nobody can find.

**Private files need an authorization check on every request.** Customer photos show people's homes, so they are **never** in a public folder. They're served only by an admin route:

```js
// server/src/routes/admin-quotes.js: behind requireAdmin (deny by default)
const { rows } = await pool.query(
  "select id from quote_photos where id = $1 and quote_id = $2",   // must belong to THIS quote
  [photoId.data, id.data]);
if (!rows[0]) return res.status(404).json({ message: "Photo not found." });
res.sendFile(photoPath(rows[0].id), { headers: { "Content-Type": "image/jpeg", ... } });
```

The `and quote_id = $2` check prevents **IDOR** (chapter 16): a photo id with the wrong quote number gives 404. We also set `Content-Type` ourselves, and helmet adds `X-Content-Type-Options: nosniff`, so browsers never guess the type.

**Photos aren't emailed.** The business alert only says "2 attached. View them in the admin dashboard." Email is a less safe place for private images, since emails get forwarded and are stored on many servers.

**A real hole we found in this step.** Vite's dev server would serve *any* file in the project folder at `/@fs/...`, including uploaded photos and server code. It's only reachable from your own computer and isn't used in production, but we closed it with an **allow-list** in [client/vite.config.js](../client/vite.config.js) (`server.fs.allow`). Afterwards: 403. Lesson: check what your *tools* expose, not just your own code.

**Check yourself**
1. Why might local disk storage lose photos after deploying to a host like Render?
2. In what order do we write files and database rows, and why?
3. What does `and quote_id = $2` protect against?

---

## 22. The server is the source of truth

**The idea.** Anything the browser sends can be changed by the user (browser dev tools, curl). So anything that *matters* (prices, permissions, totals, discounts) must be **decided by the server**. The browser only *displays* what the server decided.

**The classic mistake:**
```js
// ❌ browser calculates the price and sends it; server saves whatever it receives
fetch("/api/quotes", { body: JSON.stringify({ ...answers, price: 1 }) });
```
Online shops have lost real money this way.

**Decision: pricing lives only on the server.** [server/src/pricing/rates.js](../server/src/pricing/rates.js) holds the price list; the browser asks `POST /api/estimate` and shows the answer.

| | Server-only (what we use) | Shared code (same function in browser and server) |
|---|---|---|
| Speed | small network delay (~50 ms) | instant |
| Price list | stays on the server | downloaded by every visitor, competitors included |
| Changing prices | one place | one place, but needs a new frontend build |

Even with shared code you'd *still* have to recompute on the server. Server-only is simpler to reason about: one place decides.

**When a quote is saved, the server calculates the estimate again itself.** It never takes one from the request:

```js
// server/src/routes/quotes.js
const q = parsed.data;     // quoteSchema has no price fields, so any sent by the browser are dropped
const est = estimate(q);   // the server's own calculation
// ... saved as estimate_low_cents, estimate_high_cents, estimate_version
```

Tested: we sent `"estimate_low_cents": 100, "price": 1` with a quote. The database saved $410–$555, the server's own numbers.

**Snapshots and versions.** Prices will change. If we only stored the job details, recalculating next year would show a different estimate from the one the customer actually saw. So we **save a snapshot** of the numbers *and* which price list produced them (`estimate_version`). Same idea as an invoice: it keeps the price on the day, even after the price list changes.

**Check yourself**
1. If the browser already shows the estimate, why does the server calculate it again when saving?
2. Why store `estimate_version`?

---

## 23. Business logic as pure functions, and money in cents

**Pure functions.** `estimate(input)` in [server/src/pricing/estimate.js](../server/src/pricing/estimate.js) doesn't touch the database, the network or the clock. Same input → same output. That makes it:
- **easy to test:** 6 tests check it without starting a server ([server/test/pricing.test.js](../server/test/pricing.test.js));
- **reusable:** both the `/api/estimate` route and the quote route call it;
- **easy to read:** the routes deal with HTTP; the pricing file deals with prices.

This separation (*routes* handle requests, *business logic* lives in plain functions) keeps code manageable as an app grows.

**Data, not code, for things that change.** Prices are in a plain object (`rates`), separate from the logic. Changing a price means editing a number, not an `if` statement.

**Money in whole cents.** Computers store decimals in binary, so some can't be exact:

```js
0.1 + 0.2            // 0.30000000000000004
```

Tiny errors add up and cause "$0.01 off" bugs. So all money is an **integer number of cents** (`18000` = $180.00). We round once, deliberately, where it matters (`Math.round`), and format only for display ([shared/money.js](../shared/money.js)). The database columns are `int`, named `..._cents` so nobody wonders about the unit. (A bigger app might use Postgres `numeric`, which is also exact.)

**Say what you don't know.** The function returns one of three shapes: `price`, `visit` (commercial or high-rise jobs that vary too much) or `incomplete` (says what's missing). That's better than guessing a wrong price. It shows a *range* (±15%) and always says "estimate", because a form can't see everything.

**Check yourself**
1. What makes a function "pure", and why is that easy to test?
2. Why `18000` instead of `180.00`?

---

## 24. Talking to the API efficiently: debounce and cancel

The estimate updates as the visitor fills in the form. Calling the API on *every* keystroke would waste requests, and answers could arrive out of order. [client/src/lib/useEstimate.js](../client/src/lib/useEstimate.js) uses two standard tricks:

**Debounce:** wait until the user pauses.
```js
clearTimeout(timer.current);
timer.current = setTimeout(sendRequest, 350);   // restarts on every change; fires 350 ms after the last one
```

**Cancel stale requests (race conditions).** Request A is sent, then B. If A is slow, it could arrive *after* B and show an old price. So each new request aborts the previous one:
```js
inFlight.current?.abort();               // cancel the old request
const controller = new AbortController();
fetch("/api/estimate", { ..., signal: controller.signal });
```

**And the server still protects itself:** `/api/estimate` has its own rate limit (60 per minute per IP) and validates its input like any other endpoint. Client-side politeness is nice, but the server can't rely on it.

Tested: typing and changing several fields sent only a few requests, and the final number always matched the final answers.

**Check yourself**
1. What problem does debouncing solve? What problem does aborting solve?
2. Why does the estimate endpoint need a rate limit if the browser already debounces?

---

## 25. Serverless: no disk, no shared memory, no "later"

On your laptop, `npm run dev` starts **one** server that runs for hours. On Vercel there is no always-on server. Each request to `/api/...` may start a fresh copy of our Express app (a **serverless function**), several copies can run at once, and a copy can be frozen or thrown away the moment it has answered.

The entry point is tiny, [api/index.js](../api/index.js):
```js
import { createApp } from "../server/src/app.js";
export default createApp();   // Vercel calls this app for every /api request
```

That one change of setting breaks three assumptions, and each one hit our code:

| Assumption on a normal server | Why it fails on Vercel | What we changed |
|---|---|---|
| "Files I write stay there" | Each copy's disk is temporary and not shared | Photos are stored in Postgres (`quote_photos.data`, migration 006) via [uploads/storage.js](../server/src/uploads/storage.js) |
| "My memory is shared by every request" | Each copy has its own memory | Rate-limit counters moved to a `rate_limits` table ([security/rate-limit.js](../server/src/security/rate-limit.js)) |
| "I can finish work after I reply" | The copy may be frozen right after replying | The quote route now **awaits** the emails before answering |

**Stateless servers.** The general rule: anything that must survive between requests lives *outside* the app (database, object storage), never in a variable or a local file. Our admin sessions already followed this rule (chapter 13): they were in the database from the start, so login just works on Vercel.

**Why the rate-limit store is one SQL statement.** Two requests can arrive at the same moment on two copies. If each one *read* the count (4), added one and *wrote* 5, one hit would be lost. So the increment happens inside the database in a single atomic `insert … on conflict do update … returning hits`. The database makes sure the two updates happen one after the other.

**Photos in the database: the trade-off.** Storing files in Postgres is unusual for big sites. Object storage (S3, Cloudflare R2) is cheaper per GB and keeps the database small. But for us it's free, private by default, needs no extra account, and photos are included in every backup. After the browser shrinks them (chapter 26), each photo is a few hundred KB, so the free 0.5 GB holds well over a thousand. Because every photo read and write goes through `storage.js`, moving to R2 later means changing one file.

**Common mistakes**
- Writing uploads to `/tmp` on a serverless platform and wondering why they disappear.
- Counting attempts in memory, then deploying to a platform with many copies: the limit silently stops working.
- "Fire and forget" work after `res.json()`: on serverless it may never run.

**Check yourself**
1. Admin sessions needed no change to work on Vercel. Why?
2. Why does the rate-limit increment have to be one SQL statement rather than a SELECT followed by an UPDATE?
3. What would happen to customer emails if `notifyNewQuote` were not awaited?

---

## 26. Environments, platform limits and production settings

The same code runs in two **environments**: development (your laptop) and production (Vercel). What differs is the *settings*, given as environment variables (chapter 7):

| Setting | Development | Production (Vercel) |
|---|---|---|
| `DATABASE_URL` | local Postgres, in `server/.env` | Neon, typed into Vercel's Environment Variables page |
| Cookies | not `Secure` (no HTTPS on localhost) | `Secure`: only sent over HTTPS |
| `trust proxy` | off | on: Vercel's proxy tells us the visitor's real IP |
| Emails | printed in the terminal | sent through Resend |

[config.js](../server/src/config.js) decides which one we're in. We don't rely on someone remembering to set `NODE_ENV`, because Vercel always sets `VERCEL=1`:
```js
const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
```
At start-up in production it warns about missing email settings, so a mistake shows up in the logs on the first request rather than weeks later when someone notices that no emails arrived.

**Secrets never go in Git.** The production database password exists in exactly two places: Vercel's settings (for the live site) and `server/.env.production` on your laptop (for migrations and backups). `.gitignore` ignores every `.env.*` file.

**Platform limits shape the design.** Vercel refuses any request body over **4.5 MB**, before our code even runs. Our old limit allowed 5 photos × 8 MB. Instead of hoping, we designed around it:
- The browser shrinks each photo to 1600 px JPEG first ([client/src/lib/shrinkPhoto.js](../client/src/lib/shrinkPhoto.js)). A 6.7 MB test photo became 237 KB.
- `photoRules.maxTotalBytes` (4 MB) is checked in the browser *and* on the server ([uploads/receive.js](../server/src/uploads/receive.js)), so the customer gets a clear message instead of Vercel's bare error.
- The server still opens and re-encodes every photo (chapter 20). The browser's shrinking is a convenience, never a security check.

**Security headers for pages, too.** Locally, `helmet` adds security headers to API responses. On Vercel the website pages are served by Vercel's CDN, not by Express, so [vercel.json](../vercel.json) adds the same headers (Content-Security-Policy, HSTS, nosniff…) to every response. During the private preview it also adds `X-Robots-Tag: noindex`, which tells search engines not to list the site yet.

**Common mistakes**
- Using the development database by accident in production (or the reverse). Two separate env files make it obvious which one you're using.
- Discovering a platform limit after launch, when customers' uploads start failing.
- Setting security headers only in Express when the pages aren't served by Express.

**Check yourself**
1. Why does the server keep checking photo size and contents if the browser already shrinks them?
2. Where does the production database password live? Where must it never be?
3. What does `X-Robots-Tag: noindex` do, and why do we remove it at launch?

---

## 27. Backups you have actually restored

A **backup** is a copy of the data you can go back to. Things it protects against: a bad migration, a mistaken delete, the hosting company losing data, or an account being locked.

We have two layers:
1. **Neon's built-in history**: on the free plan you can restore the database to an earlier moment within a short window (hours). Good for "I just broke something".
2. **Our own copies** on your laptop: `npm run db:backup` runs `pg_dump` against the live database and saves `backups/8848-<date>.dump` ([scripts/backup.js](../server/src/scripts/backup.js)). These survive even if the Neon account disappears.

**A backup you've never restored is only a hope.** So the guide includes restoring one into a throwaway local database and checking it has the quotes in it:
```bash
createdb restore_test
pg_restore --no-owner --dbname=restore_test backups/8848-2026-12-11-10-00.dump
psql restore_test -c "select count(*) from quote_requests"
dropdb restore_test
```

**Backups contain customer data.** The `backups/` folder is gitignored, and the files deserve the same care as the database: keep them on an encrypted laptop, and delete old ones you no longer need.

**Common mistakes**
- Backups that silently stopped months ago. Put the backup in your calendar (weekly), and look at the file size.
- Keeping the only copy in the same place as the data it protects.
- Committing a backup file to Git.

**Check yourself**
1. Neon already keeps history. Why make our own copies too?
2. What's the only way to know a backup works?

---

## Glossary

- **API:** the URLs your server answers (for example `POST /api/quotes`).
- **Authentication / Authorization:** who you are / what you may do.
- **CSRF:** another site tricking your browser into sending a request with your cookies.
- **Endpoint / route:** one method + URL the server handles.
- **Environment (dev / production):** the same code running with different settings in different places.
- **Environment variable:** a setting given to the program from outside its code.
- **EXIF:** metadata inside photos (camera, date, often GPS location).
- **Hash:** one-way fingerprint of data. **Salt:** random data mixed in before hashing.
- **HttpOnly / Secure / SameSite:** cookie flags (chapter 13).
- **Index:** a lookup structure that lets the database find rows without reading the whole table.
- **Debounce:** waiting until input stops changing before acting.
- **Decompression bomb:** a small file that needs enormous memory to open.
- **Idempotent:** safe to run more than once with the same result (our migrations).
- **Multipart/form-data:** the request format for forms that include files.
- **Mass assignment:** saving whatever fields a request sends, including ones it shouldn't change.
- **Middleware:** a function a request passes through in Express.
- **Migration:** a numbered, recorded change to the database structure.
- **OWASP:** a non-profit that publishes widely used web security guidance (the "OWASP Top 10").
- **Path traversal:** using `../` in a name to reach files outside the intended folder.
- **Pagination:** returning a large list one page at a time.
- **Parameterized query:** SQL with `$1` placeholders and values sent separately.
- **REST:** API style where URLs name things and HTTP methods say what to do.
- **Pure function:** output depends only on input; no side effects.
- **Race condition:** a bug where the result depends on which of two things finishes first.
- **Rate limit:** cap on requests per client per time window.
- **Serverless function:** code the platform starts on demand for each request, possibly as several short-lived copies.
- **Stateless:** keeping nothing between requests in the app itself; everything lasting lives in the database or storage.
- **Atomic:** happens all at once; nothing can happen in between.
- **CDN:** servers around the world that deliver static files (our built website) quickly.
- **Backup / restore:** saving a copy of the data / putting it back.
- **Source of truth:** the one place that decides a value; everything else just displays it.
- **Session:** the server's record that a browser is logged in.
- **Transaction:** a group of database changes that all succeed or all roll back.
- **XSS:** cross-site scripting: getting your script to run on someone else's page.

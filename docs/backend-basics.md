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

## Glossary

- **API:** the URLs your server answers (for example `POST /api/quotes`).
- **Authentication / Authorization:** who you are / what you may do.
- **CSRF:** another site tricking your browser into sending a request with your cookies.
- **Endpoint / route:** one method + URL the server handles.
- **Environment variable:** a setting given to the program from outside its code.
- **Hash:** one-way fingerprint of data. **Salt:** random data mixed in before hashing.
- **HttpOnly / Secure / SameSite:** cookie flags (chapter 13).
- **Idempotent:** safe to run more than once with the same result (our migrations).
- **Middleware:** a function a request passes through in Express.
- **Migration:** a numbered, recorded change to the database structure.
- **OWASP:** a non-profit that publishes widely used web security guidance (the "OWASP Top 10").
- **Parameterized query:** SQL with `$1` placeholders and values sent separately.
- **Rate limit:** cap on requests per client per time window.
- **Session:** the server's record that a browser is logged in.
- **Transaction:** a group of database changes that all succeed or all roll back.
- **XSS:** cross-site scripting: getting your script to run on someone else's page.

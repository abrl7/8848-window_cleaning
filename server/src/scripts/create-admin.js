// Create an admin account, or set a new password for an existing one.
//   npm run admin:create
// Asks for the email and password in the terminal (the password isn't shown as you type).
// Passwords are never put in code, in .env, or in a command line where they'd stay in your shell history.
import { createInterface } from "node:readline";
import { loginSchema } from "@site/shared/admin.js";
import { hashPassword } from "../auth/password.js";
import { pool } from "../db.js";

const MIN_LENGTH = 12;

function ask(rl, question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    rl.muted = false;
    rl.question(question, (answer) => {
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    rl.muted = hidden;
  });
}

async function readAnswers() {
  if (!process.stdin.isTTY) {
    // Piped input (used by automated tests): first line email, second line password.
    let input = "";
    for await (const chunk of process.stdin) input += chunk;
    const [email = "", password = ""] = input.split(/\r?\n/);
    return { email, password, confirm: password };
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => {
    if (!rl.muted) rl.output.write(s);
  };
  const email = await ask(rl, "Admin email: ");
  const password = await ask(rl, `Password (at least ${MIN_LENGTH} characters): `, { hidden: true });
  const confirm = await ask(rl, "Type it again: ", { hidden: true });
  rl.close();
  return { email, password, confirm };
}

try {
  const { email, password, confirm } = await readAnswers();
  const parsed = loginSchema.safeParse({ email: email.trim(), password });
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  if (password.length < MIN_LENGTH) throw new Error(`Use at least ${MIN_LENGTH} characters. A short phrase works well.`);
  if (password !== confirm) throw new Error("The two passwords don't match.");

  const normalized = parsed.data.email.toLowerCase();
  const hash = await hashPassword(password);
  const { rows } = await pool.query(
    `insert into admin_users (email, password_hash) values ($1, $2)
     on conflict (email) do update set password_hash = excluded.password_hash
     returning id, (xmax = 0) as created`,
    [normalized, hash],
  );
  if (!rows[0].created) {
    // New password: sign out every existing session for this admin.
    await pool.query("delete from admin_sessions where user_id = $1", [rows[0].id]);
  }
  console.log(rows[0].created ? `Created admin ${normalized}.` : `Updated the password for ${normalized} and signed out its sessions.`);
} catch (err) {
  console.error(`Not saved: ${err.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}

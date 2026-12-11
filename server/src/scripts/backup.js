// Saves a full copy of the database to backups/<name>-<date>.dump on this computer.
//   npm run db:backup            (uses DATABASE_URL from server/.env.production)
// Restore into a local test database to check a backup really works:
//   createdb restore_test && pg_restore --no-owner --dbname=restore_test backups/<file>.dump
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (put it in server/.env.production).");

const backupsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../backups");
await mkdir(backupsDir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
const file = path.join(backupsDir, `8848-${stamp}.dump`);

// --format=custom: compressed, and pg_restore can restore all or part of it.
// The URL (with its password) is passed to pg_dump directly and never printed.
const child = spawn("pg_dump", ["--format=custom", "--no-owner", "--no-privileges", `--file=${file}`, `--dbname=${url}`], {
  stdio: "inherit",
});
child.on("error", () => {
  console.error("Couldn't run pg_dump. Is PostgreSQL installed on this computer?");
  process.exitCode = 1;
});
child.on("exit", (code) => {
  if (code === 0) console.log(`Backup saved: ${path.relative(process.cwd(), file)}`);
  else {
    console.error(`pg_dump failed (exit code ${code}).`);
    process.exitCode = 1;
  }
});

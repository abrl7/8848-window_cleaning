import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "../config.js";

/**
 * Where photo files live. Everything else in the app goes through these three functions,
 * so moving to cloud storage (S3 / Cloudflare R2) later means changing only this file.
 *
 * File names are always <random uuid>.jpg, made by us. We never use the name the
 * visitor's computer sent: names like "../../server/.env" could write outside this folder.
 */
const fileFor = (id) => path.join(config.uploadsDir, "quote-photos", `${id}.jpg`);

export async function savePhoto(id, data) {
  await mkdir(path.dirname(fileFor(id)), { recursive: true });
  await writeFile(fileFor(id), data, { flag: "wx" }); // "wx": fail rather than overwrite an existing file
}

export async function deletePhoto(id) {
  await unlink(fileFor(id)).catch(() => {});
}

export function photoPath(id) {
  return fileFor(id);
}

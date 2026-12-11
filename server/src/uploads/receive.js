import multer from "multer";
import { photoRules } from "@site/shared/quote.js";

/**
 * Reads a multipart/form-data request (a form with files) into memory.
 * The limits are the important part: without them, one request could send
 * gigabytes and fill up our server's memory or disk.
 */
const parser = multer({
  storage: multer.memoryStorage(), // files stay in memory until we've checked them; nothing touches disk yet
  limits: {
    files: photoRules.maxFiles,
    fileSize: photoRules.maxBytes,
    fields: 5, // we only expect "data" (and the honeypot)
    fieldSize: 100 * 1024, // the JSON with the form answers
    parts: photoRules.maxFiles + 5,
  },
}).array("photos", photoRules.maxFiles);

const mb = (bytes) => bytes / 1024 / 1024;
const messages = {
  LIMIT_FILE_SIZE: `Each photo must be under ${mb(photoRules.maxBytes)} MB.`,
  LIMIT_FILE_COUNT: `You can attach up to ${photoRules.maxFiles} photos.`,
  LIMIT_UNEXPECTED_FILE: `You can attach up to ${photoRules.maxFiles} photos.`,
};

/** Express middleware: parse the upload, or answer with a clear error. Non-multipart requests pass straight through. */
export function receivePhotos(req, res, next) {
  parser(req, res, (err) => {
    if (!err) {
      // Each file is under the per-photo limit; also cap them together (Vercel's request limit).
      const total = (req.files ?? []).reduce((sum, f) => sum + f.size, 0);
      if (total > photoRules.maxTotalBytes) {
        return res.status(413).json({ message: `Photos must add up to less than ${mb(photoRules.maxTotalBytes)} MB. Try removing one.` });
      }
      return next();
    }
    if (err instanceof multer.MulterError) {
      const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({ message: messages[err.code] ?? "The upload wasn't accepted. Please try again." });
    }
    next(err);
  });
}

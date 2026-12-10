import sharp from "sharp";

// Formats we accept, judged by the file's actual contents (not its name or the browser's label).
// SVG is deliberately missing: an SVG is a text file that can contain JavaScript.
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "heif"]);

export class PhotoError extends Error {}

/**
 * Check one uploaded image and turn it into a clean, safe JPEG.
 *
 * Re-encoding (decode → new JPEG) does three jobs:
 *  1. Proves it really is an image: a renamed .exe or a fake "photo.jpg" fails to decode.
 *  2. Removes metadata (EXIF): phone photos often contain the GPS location where they were taken.
 *  3. Drops anything hidden inside the file: we only keep the pixels.
 */
export async function processPhoto(buffer) {
  let image;
  try {
    // limitInputPixels stops "decompression bombs": a tiny file that claims to be 100,000 × 100,000 pixels
    // and would need gigabytes of memory to open.
    image = sharp(buffer, { limitInputPixels: 50_000_000, failOn: "error" });
    const { format } = await image.metadata();
    if (!ALLOWED_FORMATS.has(format)) throw new PhotoError();
  } catch {
    throw new PhotoError("One of the files isn't a photo we can open. Please use JPG, PNG or WebP.");
  }

  try {
    const { data, info } = await image
      .rotate() // apply the phone's "which way is up" setting before the metadata is removed
      .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }) // plenty for quoting, much smaller files
      .jpeg({ quality: 82, mozjpeg: true }) // sharp leaves out metadata unless asked to keep it
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height, size: info.size };
  } catch {
    throw new PhotoError("One of the photos couldn't be read. It may be damaged; please try another.");
  }
}

import { photoRules } from "@site/shared/quote.js";

/**
 * Makes a phone photo small enough to upload: at most photoRules.maxSide pixels on
 * the longest side, saved as JPEG. A 5 MB photo usually becomes 200–600 KB.
 *
 * Bonus for privacy: redrawing the picture on a canvas leaves the camera's metadata
 * (including GPS location) behind. The server strips it again anyway.
 *
 * If the browser can't read the format (e.g. HEIC in Chrome), the original file is returned
 * unchanged and the server decides whether it can use it.
 */
export async function shrinkPhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file;
  }
  const scale = Math.min(1, photoRules.maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  if (!blob || blob.size >= file.size) return file; // already small: keep the original
  const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
  return new File([blob], name, { type: "image/jpeg", lastModified: file.lastModified });
}

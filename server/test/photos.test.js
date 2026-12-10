import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { PhotoError, processPhoto } from "../src/uploads/process.js";

const solid = (width, height) => ({ create: { width, height, channels: 3, background: "#9cc9d9" } });

test("a phone photo is resized and its GPS/EXIF metadata removed", async () => {
  const input = await sharp(solid(3000, 2000))
    .jpeg()
    .withExif({ IFD0: { Make: "TestPhone" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "43/1 39/1 0/1" } })
    .toBuffer();
  assert.ok((await sharp(input).metadata()).exif, "test input should have EXIF");

  const out = await processPhoto(input);
  const meta = await sharp(out.data).metadata();
  assert.equal(meta.format, "jpeg");
  assert.equal(meta.exif, undefined);
  assert.deepEqual([out.width, out.height], [2000, 1333]);
});

test("PNG and WebP are accepted and saved as JPEG", async () => {
  for (const format of ["png", "webp"]) {
    const out = await processPhoto(await sharp(solid(400, 300))[format]().toBuffer());
    assert.equal((await sharp(out.data).metadata()).format, "jpeg");
  }
});

test("files that aren't real photos are rejected, whatever their name says", async () => {
  const fakes = [
    Buffer.from("just some text called photo.jpg"),
    Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
    Buffer.from("%PDF-1.7 not an image"),
  ];
  for (const buf of fakes) {
    await assert.rejects(processPhoto(buf), PhotoError);
  }
});

test("an image bomb (tiny file, enormous pixel count) is rejected", async () => {
  const bomb = await sharp({ ...solid(10_000, 10_000), limitInputPixels: false }).toColourspace("b-w").png().toBuffer();
  assert.ok(bomb.length < 1024 * 1024, "the bomb file itself is small");
  await assert.rejects(processPhoto(bomb), PhotoError);
});

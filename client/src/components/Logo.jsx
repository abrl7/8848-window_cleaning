import { site } from "@site/shared/site.js";

// The logo mark is cropped from the brand artwork (public/logo-mark.png, 419×663, transparent).
const MARK_RATIO = 419 / 663;

/**
 * The 8848 mark, optionally with the business name beside it.
 * - Default: the cream-and-gold mark on a transparent background, for navy surfaces.
 * - tile: the mark on its own navy square, for light surfaces (it would vanish on cream).
 */
export default function Logo({ height = 44, tile = false, withName = false, nameClassName = "" }) {
  const mark = tile ? (
    <img src="/icon-192.png" alt="" width={height} height={height} className="shrink-0 rounded-lg" />
  ) : (
    <img src="/logo-mark.png" alt="" width={Math.round(height * MARK_RATIO)} height={height} className="shrink-0" />
  );
  if (!withName) return mark;
  return (
    <span className="flex items-center gap-3">
      {mark}
      <span className={`leading-none ${nameClassName}`}>
        <span className="block font-serif text-xl font-semibold tracking-wide">8848</span>
        <span className="mt-1 block text-[0.7rem] font-semibold uppercase tracking-[0.22em] opacity-80">
          Window Cleaning
        </span>
        <span className="sr-only">{site.name}</span>
      </span>
    </span>
  );
}

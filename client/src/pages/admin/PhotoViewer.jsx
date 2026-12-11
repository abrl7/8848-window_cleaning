import { useEffect, useRef } from "react";

/**
 * Full-size photo on top of the page. Uses the browser's built-in <dialog>, which
 * already closes on Esc and keeps keyboard focus inside while it's open.
 * Close with ✕, Esc, or a click on the dark background. ← → step through photos.
 */
export default function PhotoViewer({ photos, index, srcFor, onChange, onClose }) {
  const dialogRef = useRef(null);
  const open = index !== null;
  const count = photos.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || count < 2) return;
    const onKey = (e) => {
      if (e.key === "ArrowRight") onChange((index + 1) % count);
      if (e.key === "ArrowLeft") onChange((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, count, onChange]);

  const photo = open ? photos[index] : null;
  const arrow = "absolute top-1/2 -translate-y-1/2 flex size-12 items-center justify-center rounded-full bg-white/90 text-2xl text-ink hover:bg-cream";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> itself; clicks on the photo or buttons don't.
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={photo ? `Customer photo ${index + 1} of ${count}` : "Customer photo"}
      className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-ink/85"
    >
      {photo && (
        <div className="relative flex h-dvh w-screen items-center justify-center p-4 sm:p-12" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img
            src={srcFor(photo)}
            alt={`Customer photo ${index + 1} of ${count}`}
            className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo"
            autoFocus
            className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-white text-xl font-semibold text-ink shadow hover:bg-cream"
          >
            ✕
          </button>

          {count > 1 && (
            <>
              <button type="button" onClick={() => onChange((index - 1 + count) % count)} aria-label="Previous photo" className={`${arrow} left-4`}>
                ‹
              </button>
              <button type="button" onClick={() => onChange((index + 1) % count)} aria-label="Next photo" className={`${arrow} right-4`}>
                ›
              </button>
            </>
          )}

          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/85 px-4 py-1 text-sm text-cream">
            {index + 1} / {count}
            <a href={srcFor(photo)} target="_blank" rel="noreferrer" className="ml-3 underline">
              Open original
            </a>
          </p>
        </div>
      )}
    </dialog>
  );
}

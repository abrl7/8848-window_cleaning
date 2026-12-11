import { useEffect, useMemo, useRef, useState } from "react";
import { photoRules } from "@site/shared/quote.js";
import { cx, ui } from "../ui";

const maxMb = photoRules.maxBytes / 1024 / 1024;

/**
 * Optional photos for the quote form. Keeps the chosen files in React state
 * (so visitors can add a few at a time and remove one), with small previews.
 * These checks are only for friendly messages: the server checks every file again.
 */
export default function PhotoPicker({ files, onChange, error }) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState("");

  // Preview URLs point at the files in the browser's memory. Free them when they're no longer shown.
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  function add(event) {
    const picked = [...event.target.files];
    event.target.value = ""; // so picking the same file again still triggers a change
    const tooBig = picked.filter((f) => f.size > photoRules.maxBytes);
    const ok = picked.filter((f) => f.size <= photoRules.maxBytes && f.type.startsWith("image/"));
    const next = [...files, ...ok].slice(0, photoRules.maxFiles);

    if (tooBig.length) setLocalError(`${tooBig.map((f) => f.name).join(", ")}: each photo must be under ${maxMb} MB.`);
    else if (ok.length < picked.length) setLocalError("Only photos can be attached.");
    else if (files.length + ok.length > photoRules.maxFiles) setLocalError(`You can attach up to ${photoRules.maxFiles} photos.`);
    else setLocalError("");
    onChange(next);
  }

  function remove(index) {
    setLocalError("");
    onChange(files.filter((_, i) => i !== index));
  }

  const message = localError || error;

  return (
    <div>
      <span className={ui.text.label}>
        Photos <span className={ui.text.hint}>(optional, up to {photoRules.maxFiles})</span>
      </span>
      <p className={cx(ui.text.small, "mt-1")}>
        A couple of photos of the windows or building help us price it right without a visit.
      </p>

      {files.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-3">
          {files.map((file, i) => (
            <li key={previews[i]} className="relative">
              <img src={previews[i]} alt={`Photo ${i + 1}: ${file.name}`} className="size-24 rounded-xl border border-ink/15 object-cover" />
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-ink text-sm text-cream hover:bg-ink-soft"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {files.length < photoRules.maxFiles && (
        <>
          <input ref={inputRef} type="file" accept={photoRules.accept} multiple onChange={add} className="sr-only" id="photo-input" />
          <label
            htmlFor="photo-input"
            className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink/30 bg-white px-4 py-3 font-semibold hover:border-gold has-focus-visible:outline-3 has-focus-visible:outline-gold"
          >
            📷 {files.length ? "Add more photos" : "Add photos"}
          </label>
        </>
      )}

      {message && <p className={ui.text.error}>{message}</p>}
    </div>
  );
}

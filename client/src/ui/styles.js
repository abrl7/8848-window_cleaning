/**
 * The design system: every reusable look, in one file.
 *
 * Components import a named style instead of writing long Tailwind class lists:
 *
 *   import { ui } from "../ui";
 *   <h2 className={ui.text.h2}>…</h2>
 *
 * To change how every button or card on the site looks, change it here.
 * Colours and fonts come from the tokens in src/index.css (ink, cream, sand, gold…).
 *
 * Rules for this file:
 * - Write whole class names ("bg-gold"), never build them ("bg-" + color):
 *   Tailwind finds classes by reading the source, so built names would be missing.
 * - Keep one-off spacing (mt-4, gap-6) in the component. Only shared looks belong here.
 */

/** Join class names, skipping empty ones: cx("a", isOn && "b"). */
export const cx = (...classes) => classes.filter(Boolean).join(" ");

const focusRing = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold";

export const layout = {
  container: "mx-auto w-full max-w-6xl px-5 sm:px-8",
  narrow: "mx-auto w-full max-w-3xl px-5 sm:px-8",
  prose: "mx-auto w-full max-w-[68ch] px-5 sm:px-8",
  section: "py-16 md:py-24",
  sectionTight: "py-12 md:py-16",
};

/** Background + text colour pairs for full-width bands. */
export const tone = {
  cream: "bg-cream text-ink",
  sand: "bg-sand text-ink",
  white: "bg-white text-ink",
  ink: "bg-ink text-cream",
};

export const text = {
  // Headings use the serif from the logo; body text stays a friendly sans.
  display: "font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl",
  h1: "font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl",
  h2: "font-serif text-3xl font-medium leading-tight tracking-tight sm:text-4xl",
  h3: "font-serif text-xl font-semibold leading-snug sm:text-2xl",
  eyebrow: "text-sm font-semibold uppercase tracking-[0.14em] text-gold-deep",
  eyebrowOnDark: "text-sm font-semibold uppercase tracking-[0.14em] text-gold-light",
  lead: "text-lg leading-relaxed text-muted sm:text-xl",
  body: "leading-relaxed",
  muted: "text-muted",
  small: "text-sm text-muted",
  label: "font-semibold",
  hint: "font-normal text-muted",
  error: "mt-1.5 text-sm text-red-700",
};

export const link = {
  // Underlined in gold so links read as links without shouting.
  inline: "font-semibold underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink",
  arrow: "inline-flex items-center gap-1.5 font-semibold text-ink hover:text-gold-deep",
  onDark: "hover:text-white",
};

const buttonBase = cx(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors",
  "disabled:cursor-not-allowed disabled:opacity-60",
  focusRing,
);

const buttonSizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3",
  lg: "px-8 py-4 text-lg",
};

const buttonVariants = {
  // Gold: the main action on a page (get a quote, send).
  primary: "bg-gold text-ink shadow-sm shadow-gold/30 hover:bg-gold-light",
  // Navy outline: the second choice beside a primary button.
  secondary: "border-2 border-ink/80 text-ink hover:bg-ink hover:text-cream",
  // Solid navy on light backgrounds.
  dark: "bg-ink text-cream hover:bg-ink-soft",
  // Outline on navy backgrounds.
  onDark: "border border-cream/40 text-cream hover:bg-cream/10",
};

/** button({ variant: "secondary", size: "lg" }) → class string. Used by <Button>, or directly. */
export function button({ variant = "primary", size = "md", full = false } = {}) {
  return cx(buttonBase, buttonSizes[size], buttonVariants[variant], full && "w-full");
}

export const surface = {
  card: "rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_1px_2px_rgba(22,34,51,0.04),0_12px_32px_-18px_rgba(22,34,51,0.18)] sm:p-8",
  cardFlat: "rounded-2xl bg-sand/70 p-6 sm:p-8",
  // A card that is also a link: lifts a little on hover.
  cardLink: "block rounded-2xl border border-ink/10 bg-white p-6 transition hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_16px_32px_-20px_rgba(22,34,51,0.35)] sm:p-7",
  callout: "rounded-2xl border border-gold/40 bg-white px-6 py-5",
  divider: "border-ink/10",
};

export const form = {
  input: cx(
    "mt-1.5 block w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink placeholder:text-muted/70",
    "focus:border-gold focus:outline-none focus:ring-3 focus:ring-gold/25",
    "aria-invalid:border-red-600",
  ),
  // A checkbox or radio inside a tappable box.
  choice: cx(
    "flex cursor-pointer items-center gap-3 rounded-xl border border-ink/15 bg-white px-4 py-3 transition-colors",
    "hover:border-ink/40 has-checked:border-gold has-checked:bg-gold/10",
    "has-focus-visible:outline-3 has-focus-visible:outline-gold",
  ),
  choiceInput: "size-4 accent-ink",
  checkbox: "mt-1 size-5 accent-ink",
};

export const feedback = {
  error: "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-900 focus:outline-none",
  info: "rounded-xl bg-sand px-4 py-3",
};

export const badge = {
  base: "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold",
  new: "bg-gold text-ink",
  contacted: "bg-sky-100 text-sky-900",
  quoted: "bg-ink text-cream",
  won: "bg-emerald-100 text-emerald-900",
  lost: "bg-ink/10 text-muted",
};

export const table = {
  wrap: "overflow-x-auto rounded-2xl border border-ink/10 bg-white",
  table: "w-full text-left text-sm",
  head: "bg-sand/60 text-muted",
  th: "px-4 py-3 font-semibold",
  row: "border-t border-ink/10 hover:bg-cream",
  td: "px-4 py-3",
};

/** Small pill-shaped toggles, e.g. the status filter in admin. */
export function pill(active) {
  return cx(
    "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
    focusRing,
    active ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink/50",
  );
}

/** Everything in one object, for `import { ui } from "../ui"`. */
export const ui = { layout, tone, text, link, button, surface, form, feedback, badge, table, pill, cx };

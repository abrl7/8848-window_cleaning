import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { services, site } from "@site/shared/site.js";
import {
  contactMethods,
  extras,
  fieldErrors,
  formDataToObject,
  propertyTypes,
  quoteSchema,
  scopes,
  timeSlots,
  windowCounts,
} from "@site/shared/quote.js";
import Seo from "../components/Seo.jsx";
import PageHeader from "../components/PageHeader.jsx";
import PhotoPicker from "../components/PhotoPicker.jsx";
import EstimatePanel from "../components/EstimatePanel.jsx";
import { useEstimate } from "../lib/useEstimate.js";

const inputClass =
  "mt-1.5 block w-full rounded-sm border border-ink/25 bg-white px-3 py-2.5 aria-invalid:border-red-600 focus:border-ink focus:outline-none";

export default function Quote() {
  const [searchParams] = useSearchParams();
  // Service pages link here with ?service=<slug> to pre-tick that service.
  const preselected = searchParams.get("service");
  const navigate = useNavigate();
  const alertRef = useRef(null);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [photos, setPhotos] = useState([]);
  const formRef = useRef(null);
  const estimate = useEstimate();
  const requestEstimate = estimate.request;

  // A service may already be ticked from ?service=..., so ask for an estimate on first load.
  useEffect(() => {
    if (formRef.current) requestEstimate(formRef.current);
  }, [requestEstimate]);

  function showProblem(msg, fields = {}) {
    setMessage(msg);
    setErrors(fields);
    // Move focus to the summary so keyboard and screen-reader users hear what went wrong.
    requestAnimationFrame(() => alertRef.current?.focus());
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const data = formDataToObject(new FormData(event.currentTarget));

    // Check in the browser first for instant feedback; the server checks again.
    const parsed = quoteSchema.safeParse(data);
    if (!parsed.success) {
      showProblem("Some details need fixing. They're marked below.", fieldErrors(parsed.error));
      return;
    }

    setPending(true);
    try {
      // multipart/form-data: the answers as JSON in one field, plus the photo files.
      // (No Content-Type header: the browser sets it, including the boundary between parts.)
      const body = new FormData();
      body.append("data", JSON.stringify(data));
      photos.forEach((file) => body.append("photos", file));
      const res = await fetch("/api/quotes", { method: "POST", body });
      if (res.ok) {
        navigate("/quote/thanks");
        return;
      }
      const result = await res.json().catch(() => ({}));
      showProblem(
        result.message ?? `We couldn't send your request. Please try again, or call us at ${site.phone}.`,
        result.errors ?? {},
      );
    } catch {
      showProblem(`We couldn't reach our server. Check your connection and try again, or call us at ${site.phone}.`);
    } finally {
      setPending(false);
    }
  }

  const e = errors;

  return (
    <>
      <Seo title="Get a free quote" description="Tell us about your windows and get a fixed price, HST shown. No obligation." />
      <PageHeader title="Get a free quote">
        A few details and we&apos;ll send one fixed price, HST shown. {site.responsePromise}. Prefer to talk?{" "}
        <a href={site.phoneHref} className="font-semibold text-ink underline">
          Call {site.phone}
        </a>
        .
      </PageHeader>

      <div className="mx-auto max-w-4xl px-5 py-14">
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onChange={(event) => requestEstimate(event.currentTarget)}
          className="space-y-12"
          noValidate
        >
          {message && (
            <p
              ref={alertRef}
              tabIndex={-1}
              role="alert"
              className="border-l-4 border-red-600 bg-red-50 px-4 py-3 text-red-900 focus:outline-none"
            >
              {message}
            </p>
          )}

          {/* Honeypot for bots */}
          <div className="hidden" aria-hidden="true">
            <label>
              Leave this empty
              <input name="company_website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <Step n={1} title="What do you need cleaned?">
            <fieldset>
              <legend className="font-semibold">Services</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {services.map((s) => (
                  <Choice
                    key={s.slug}
                    type="checkbox"
                    name="services"
                    value={s.slug}
                    defaultChecked={s.slug === preselected}
                  >
                    {s.name}
                  </Choice>
                ))}
              </div>
              <FieldError msg={e.services} />
            </fieldset>

            <fieldset>
              <legend className="font-semibold">Inside, outside or both?</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {scopes.map((s) => (
                  <Choice key={s.value} type="radio" name="scope" value={s.value}>
                    {s.label}
                  </Choice>
                ))}
              </div>
              <FieldError msg={e.scope} />
            </fieldset>

            <fieldset>
              <legend className="font-semibold">
                Extras <span className="font-normal text-slate">(optional)</span>
              </legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {extras.map((x) => (
                  <Choice key={x} type="checkbox" name="extras" value={x}>
                    {x}
                  </Choice>
                ))}
              </div>
            </fieldset>
          </Step>

          <Step n={2} title="About the property">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Property type" error={e.propertyType}>
                <select name="propertyType" defaultValue="" className={inputClass} aria-invalid={!!e.propertyType}>
                  <option value="" disabled>
                    Choose one
                  </option>
                  {propertyTypes.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Field>
              <Field label="Storeys" hint="optional" error={e.storeys}>
                <input
                  name="storeys"
                  type="number"
                  min={1}
                  max={80}
                  inputMode="numeric"
                  className={inputClass}
                  aria-invalid={!!e.storeys}
                />
              </Field>
              <Field label="Number of windows" hint="optional">
                <select name="windowCount" defaultValue="" className={inputClass}>
                  <option value="">Choose one</option>
                  {windowCounts.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-[2fr_1fr_1fr]">
              <Field label="Street address" error={e.address}>
                <input name="address" autoComplete="street-address" className={inputClass} aria-invalid={!!e.address} />
              </Field>
              <Field label="City" error={e.city}>
                <input name="city" autoComplete="address-level2" className={inputClass} aria-invalid={!!e.city} />
              </Field>
              <Field label="Postal code" error={e.postalCode}>
                <input
                  name="postalCode"
                  autoComplete="postal-code"
                  className={`${inputClass} uppercase`}
                  aria-invalid={!!e.postalCode}
                />
              </Field>
            </div>
          </Step>

          <EstimatePanel result={estimate.result} loading={estimate.loading} />

          <Step n={3} title="When suits you?">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Preferred date" hint="optional" error={e.preferredDate}>
                <input name="preferredDate" type="date" className={inputClass} aria-invalid={!!e.preferredDate} />
              </Field>
              <Field label="Time of day" hint="optional">
                <select name="preferredTime" defaultValue="" className={inputClass}>
                  <option value="">No preference</option>
                  {timeSlots.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Anything we should know?" hint="optional" error={e.notes}>
              <textarea
                name="notes"
                rows={4}
                placeholder="Gate codes, parking, hard-to-reach windows, paint on the glass…"
                className={inputClass}
              />
            </Field>
            <PhotoPicker files={photos} onChange={setPhotos} error={e.photos} />
          </Step>

          <Step n={4} title="How do we reach you?">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Name" error={e.name}>
                <input name="name" autoComplete="name" className={inputClass} aria-invalid={!!e.name} />
              </Field>
              <Field label="Phone" error={e.phone}>
                <input name="phone" type="tel" autoComplete="tel" className={inputClass} aria-invalid={!!e.phone} />
              </Field>
              <Field label="Email" error={e.email}>
                <input name="email" type="email" autoComplete="email" className={inputClass} aria-invalid={!!e.email} />
              </Field>
            </div>
            <fieldset>
              <legend className="font-semibold">Best way to send your quote</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {contactMethods.map((m) => (
                  <Choice key={m} type="radio" name="contactMethod" value={m} defaultChecked={m === "Email"}>
                    {m}
                  </Choice>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="flex items-start gap-3">
                <input type="checkbox" name="consent" className="mt-1 size-5 accent-ink" aria-invalid={!!e.consent} />
                <span>
                  You can contact me about this quote. We don&apos;t share your details or add you to a mailing list.
                  See our{" "}
                  <Link to="/privacy-policy" className="underline">
                    privacy policy
                  </Link>
                  .
                </span>
              </label>
              <FieldError msg={e.consent} />
            </div>
          </Step>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-sm bg-safety px-8 py-4 text-lg font-semibold text-ink hover:bg-safety-deep disabled:opacity-60 sm:w-auto"
          >
            {pending ? "Sending your request…" : "Send quote request"}
          </button>
        </form>
      </div>
    </>
  );
}

function Step({ n, title, children }) {
  return (
    <section className="space-y-6 border-t-[6px] border-ink pt-6">
      <h2 className="heading text-2xl">
        <span className="mr-3 text-slate">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, hint, error, children }) {
  return (
    <div>
      <label className="block">
        <span className="font-semibold">
          {label} {hint && <span className="font-normal text-slate">({hint})</span>}
        </span>
        {children}
      </label>
      <FieldError msg={error} />
    </div>
  );
}

function Choice({ type, name, value, defaultChecked, children }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-sm border border-ink/20 px-4 py-3 has-checked:border-ink has-checked:bg-glass has-focus-visible:outline-3 has-focus-visible:outline-safety">
      <input type={type} name={name} value={value} defaultChecked={defaultChecked} className="size-4 accent-ink" />
      {children}
    </label>
  );
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1.5 text-sm text-red-700">{msg}</p>;
}

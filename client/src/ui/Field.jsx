import { form, text } from "./styles.js";

/** A labelled form control with an optional hint and error message. */
export function Field({ label, hint, error, children }) {
  return (
    <div>
      <label className="block">
        <span className={text.label}>
          {label} {hint && <span className={text.hint}>({hint})</span>}
        </span>
        {children}
      </label>
      <FieldError msg={error} />
    </div>
  );
}

/** A checkbox or radio button inside a large, easy-to-tap box. */
export function Choice({ type, name, value, defaultChecked, children }) {
  return (
    <label className={form.choice}>
      <input type={type} name={name} value={value} defaultChecked={defaultChecked} className={form.choiceInput} />
      {children}
    </label>
  );
}

export function FieldError({ msg }) {
  if (!msg) return null;
  return <p className={text.error}>{msg}</p>;
}

import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../../components/Seo.jsx";
import Logo from "../../components/Logo.jsx";
import { Button, cx, ui } from "../../ui";

const inputClass = ui.form.input;

export default function AdminLogin() {
  const navigate = useNavigate();
  const alertRef = useRef(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      if (res.ok) return navigate("/admin", { replace: true });
      const data = await res.json().catch(() => ({}));
      setMessage(data.message ?? "Couldn't sign in. Try again.");
    } catch {
      setMessage("Couldn't reach the server. Check your connection.");
    } finally {
      setPending(false);
    }
    requestAnimationFrame(() => alertRef.current?.focus());
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-sand px-5">
      <Seo title="Admin sign in" noindex />
      <div className={cx(ui.surface.card, "w-full max-w-sm")}>
        <div className="flex items-center gap-3 font-semibold">
          <Logo height={44} tile /> {site.name}
        </div>
        <h1 className={cx(ui.text.h3, "mt-6")}>Admin sign in</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {message && (
            <p
              ref={alertRef}
              tabIndex={-1}
              role="alert"
              className={ui.feedback.error}
            >
              {message}
            </p>
          )}
          <label className="block">
            <span className={ui.text.label}>Email</span>
            <input name="email" type="email" autoComplete="username" required className={inputClass} />
          </label>
          <label className="block">
            <span className={ui.text.label}>Password</span>
            <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
          </label>
          <Button type="submit" disabled={pending} full>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
      <Link to="/" className={cx(ui.link.inline, "mt-6 text-sm")}>
        ← Back to the website
      </Link>
    </main>
  );
}

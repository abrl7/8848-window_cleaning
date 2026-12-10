import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../../components/Seo.jsx";
import Logo from "../../components/Logo.jsx";

const inputClass =
  "mt-1.5 block w-full rounded-sm border border-ink/25 bg-white px-3 py-2.5 focus:border-ink focus:outline-none";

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-glass px-5 font-sans antialiased">
      <Seo title="Admin sign in" noindex />
      <div className="w-full max-w-sm border-t-[6px] border-ink bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2 font-semibold">
          <Logo /> {site.name}
        </div>
        <h1 className="heading mt-6 text-2xl">Admin sign in</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
          <label className="block">
            <span className="font-semibold">Email</span>
            <input name="email" type="email" autoComplete="username" required className={inputClass} />
          </label>
          <label className="block">
            <span className="font-semibold">Password</span>
            <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-sm bg-safety px-6 py-3 font-semibold text-ink hover:bg-safety-deep disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
      <Link to="/" className="mt-6 text-sm font-semibold text-ink underline hover:text-slate">
        ← Back to the website
      </Link>
    </main>
  );
}

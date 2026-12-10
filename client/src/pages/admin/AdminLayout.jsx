import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../../components/Seo.jsx";
import Logo from "../../components/Logo.jsx";

/**
 * Frame for every admin page: checks the session once, then shows the header.
 * Hiding pages in React is only for convenience: the real protection is on the
 * server, where every /api/admin route checks the session.
 */
export default function AdminLayout() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/me")
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => !cancelled && setAdmin(data))
      .catch(() => !cancelled && navigate("/admin/login", { replace: true }));
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  async function signOut() {
    await fetch("/api/admin/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).catch(() => {});
    navigate("/admin/login", { replace: true });
  }

  if (!admin) {
    return <p className="p-8 font-sans text-slate">Checking your session…</p>;
  }

  return (
    <div className="min-h-screen bg-glass font-sans antialiased">
      <Seo title="Admin" noindex />
      <header className="flex items-center justify-between bg-ink px-5 py-3 text-white">
        <Link to="/admin" className="flex items-center gap-2 font-semibold">
          <Logo /> {site.name} admin
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:inline">{admin.email}</span>
          <button onClick={signOut} className="rounded-sm border border-white/40 px-3 py-1.5 hover:bg-white/10">
            Sign out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">
        <Outlet />
      </main>
    </div>
  );
}

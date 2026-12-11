import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { site } from "@site/shared/site.js";
import Seo from "../../components/Seo.jsx";
import Logo from "../../components/Logo.jsx";
import { Button, cx, ui } from "../../ui";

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
    return <p className={cx(ui.text.muted, "p-8")}>Checking your session…</p>;
  }

  return (
    <div className="min-h-screen bg-cream">
      <Seo title="Admin" noindex />
      <header className="flex items-center justify-between bg-ink px-5 py-3 text-cream">
        <Link to="/admin" className="flex items-center gap-3 font-semibold">
          <Logo height={36} /> {site.name} · Admin
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden sm:inline">{admin.email}</span>
          <Button onClick={signOut} variant="onDark" size="sm">
            Sign out
          </Button>
        </div>
      </header>
      <main className={cx(ui.layout.container, "py-10")}>
        <Outlet />
      </main>
    </div>
  );
}

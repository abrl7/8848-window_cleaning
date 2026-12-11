import { Link } from "react-router";
import { cities, services, site } from "@site/shared/site.js";
import { cx, ui } from "../ui";
import Logo from "./Logo.jsx";

const heading = "text-sm font-semibold uppercase tracking-[0.14em] text-gold-light";
const list = "mt-4 space-y-2.5 text-sm";

export default function Footer() {
  return (
    <footer className="bg-ink text-cream/70">
      <div className={cx(ui.layout.container, "grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]")}>
        <div>
          <Logo height={64} withName nameClassName="text-cream" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            Careful, local window cleaning for homes and businesses across {site.area}.
          </p>
        </div>

        <div>
          <h2 className={heading}>Talk to us</h2>
          <ul className={list}>
            {site.phones.map((p) => (
              <li key={p.e164}>
                <a href={p.href} className={ui.link.onDark}>
                  {p.display}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} className={cx(ui.link.onDark, "break-all")}>
                {site.email}
              </a>
            </li>
            <li>{site.hours}</li>
          </ul>
        </div>

        <div>
          <h2 className={heading}>Services</h2>
          <ul className={list}>
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={`/services/${s.slug}`} className={ui.link.onDark}>
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={heading}>Where we work</h2>
          <ul className={list}>
            {cities.map((c) => (
              <li key={c.slug}>
                <Link to={`/service-areas/${c.slug}`} className={ui.link.onDark}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className={cx(ui.layout.container, "flex flex-wrap gap-x-6 gap-y-2 py-6 text-xs")}>
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <Link to="/privacy-policy" className={ui.link.onDark}>
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}

import { Link, NavLink } from "react-router";
import { Phone } from "lucide-react";
import { site } from "@site/shared/site.js";
import { Button, cx, ui } from "../ui";
import Logo from "./Logo.jsx";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/service-areas", label: "Where we work" },
  { to: "/about", label: "About us" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

const navLinkClass = ({ isActive }) =>
  cx("py-1 transition-colors", isActive ? "text-cream underline decoration-gold decoration-2 underline-offset-8" : "hover:text-cream");

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-ink text-cream shadow-[0_1px_0_rgba(247,242,234,0.08)]">
      <div className={cx(ui.layout.container, "flex h-[4.5rem] items-center gap-6")}>
        <Link to="/" aria-label={`${site.name}, home`} className="rounded-md">
          <Logo height={46} withName />
        </Link>

        <nav aria-label="Main" className="ml-6 hidden lg:block">
          <ul className="flex gap-7 text-[0.95rem] text-cream/75">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <a href={site.phoneHref} className="hidden items-center gap-2 text-sm text-cream/85 hover:text-cream sm:flex">
            <Phone size={16} aria-hidden="true" className="text-gold-light" />
            {site.phone}
          </a>
          <Button to="/quote" size="sm">
            Free quote
          </Button>
        </div>
      </div>

      {/* Compact nav for tablets and phones */}
      <nav aria-label="Main (compact)" className="border-t border-cream/10 lg:hidden">
        <ul className={cx(ui.layout.container, "flex gap-6 overflow-x-auto py-2.5 text-sm whitespace-nowrap text-cream/75")}>
          {nav.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

import { Link, NavLink } from "react-router";
import { Phone } from "lucide-react";
import { site } from "@site/shared/site.js";
import Logo from "./Logo.jsx";

const nav = [
  { to: "/services", label: "Services" },
  { to: "/service-areas", label: "Service areas" },
  { to: "/about", label: "About" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
];

const navLinkClass = ({ isActive }) => (isActive ? "text-white underline decoration-safety decoration-2 underline-offset-8" : "hover:text-white");

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
          <Logo />
          <span className="heading text-lg">{site.shortName}</span>
        </Link>

        <nav aria-label="Main" className="ml-4 hidden lg:block">
          <ul className="flex gap-6 text-sm text-white/80">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <a href={site.phoneHref} className="hidden items-center gap-2 text-sm sm:flex">
            <Phone size={16} aria-hidden="true" />
            {site.phone}
          </a>
          <Link
            to="/quote"
            className="rounded-sm bg-safety px-4 py-2 text-sm font-semibold text-ink hover:bg-safety-deep"
          >
            Get a free quote
          </Link>
        </div>
      </div>

      {/* Compact nav for tablets and phones */}
      <nav aria-label="Main (compact)" className="border-t border-white/10 lg:hidden">
        <ul className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 py-2.5 text-sm whitespace-nowrap text-white/80">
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

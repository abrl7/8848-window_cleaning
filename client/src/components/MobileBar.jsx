import { Link } from "react-router";
import { MessageSquare, Phone } from "lucide-react";
import { site } from "@site/shared/site.js";

/** Fixed bottom bar on phones: the three ways to reach us, always one tap away. */
export default function MobileBar() {
  return (
    <nav
      aria-label="Quick contact"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-ink/10 bg-white text-sm font-semibold md:hidden"
    >
      <a href={site.phoneHref} className="flex h-16 flex-col items-center justify-center gap-1">
        <Phone size={18} aria-hidden="true" />
        Call
      </a>
      <a href={site.smsHref} className="flex h-16 flex-col items-center justify-center gap-1 border-x border-ink/10">
        <MessageSquare size={18} aria-hidden="true" />
        Text
      </a>
      <Link to="/quote" className="flex h-16 items-center justify-center bg-safety text-ink">
        Free quote
      </Link>
    </nav>
  );
}

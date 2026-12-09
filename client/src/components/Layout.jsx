import { Outlet, ScrollRestoration } from "react-router";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import MobileBar from "./MobileBar.jsx";

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col pb-16 font-sans antialiased md:pb-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-safety focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileBar />
      <ScrollRestoration />
    </div>
  );
}

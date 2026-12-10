import { createBrowserRouter } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import ServiceDetail from "./pages/ServiceDetail.jsx";
import ServiceAreas from "./pages/ServiceAreas.jsx";
import CityPage from "./pages/CityPage.jsx";
import Quote from "./pages/Quote.jsx";
import QuoteThanks from "./pages/QuoteThanks.jsx";
import About from "./pages/About.jsx";
import Faq from "./pages/Faq.jsx";
import Contact from "./pages/Contact.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import NotFound from "./pages/NotFound.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminQuotes from "./pages/admin/AdminQuotes.jsx";
import AdminQuoteDetail from "./pages/admin/AdminQuoteDetail.jsx";

export const router = createBrowserRouter([
  // Admin pages have their own simple layout (no public header or footer).
  { path: "/admin/login", element: <AdminLogin /> },
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminQuotes /> },
      { path: "quotes/:id", element: <AdminQuoteDetail /> },
    ],
  },
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/services", element: <Services /> },
      { path: "/services/:slug", element: <ServiceDetail /> },
      { path: "/service-areas", element: <ServiceAreas /> },
      { path: "/service-areas/:city", element: <CityPage /> },
      { path: "/quote", element: <Quote /> },
      { path: "/quote/thanks", element: <QuoteThanks /> },
      { path: "/about", element: <About /> },
      { path: "/faq", element: <Faq /> },
      { path: "/contact", element: <Contact /> },
      { path: "/privacy-policy", element: <PrivacyPolicy /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

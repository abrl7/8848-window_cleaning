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

export const router = createBrowserRouter([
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

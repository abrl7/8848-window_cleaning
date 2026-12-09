// Writes public/sitemap.xml from the shared content. Runs automatically before `npm run build`.
import { writeFile } from "node:fs/promises";
import { cities, services, site } from "@site/shared/site.js";

const paths = [
  "/",
  "/services",
  "/service-areas",
  "/quote",
  "/about",
  "/faq",
  "/contact",
  "/privacy-policy",
  ...services.map((s) => `/services/${s.slug}`),
  ...cities.map((c) => `/service-areas/${c.slug}`),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${site.url}${p}</loc></url>`).join("\n")}
</urlset>
`;

await writeFile(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml: ${paths.length} URLs`);

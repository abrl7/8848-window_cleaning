import { site } from "@site/shared/site.js";

/**
 * Page title and description. React 19 moves <title> and <meta> into <head> automatically.
 * Pass `noindex` for pages search engines shouldn't list.
 */
export default function Seo({ title, description, noindex = false }) {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} | Window cleaning in Toronto and the GTA`;
  return (
    <>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {noindex && <meta name="robots" content="noindex" />}
    </>
  );
}

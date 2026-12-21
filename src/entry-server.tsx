import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { faqStructuredData } from "./lib/faqStructuredData";
import { SITE_URL, metaForPath, pagePaths } from "./lib/pageMeta";

export const siteUrl = SITE_URL;
export const pages = pagePaths.map((path) => ({
  path,
  ...metaForPath(path),
  structuredData: path === "/faq" ? faqStructuredData : undefined,
}));

/** The page's HTML. Used at build time only, by scripts/prerender.mjs. */
export const render = (path: string) =>
  renderToString(
    <StrictMode>
      <StaticRouter location={encodeURI(path)}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );

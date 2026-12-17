// Runs after both Vite builds (see "build" in package.json). Puts each page's content into its own
// HTML file, so search engines and AI crawlers that don't run JavaScript can read it.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

process.env.NODE_ENV = "production"; // before React loads, so it uses its production build
const { pages, render, siteUrl } = await import("../dist-ssr/entry-server.js");

const ROOT = '<div id="root"></div>';
const template = readFileSync("dist/index.html", "utf8");

/** Swap one part of the template, and stop the build if it isn't there. */
const swap = (html, find, to) => {
  if (html.search(find) === -1) throw new Error(`index.html has no ${find}`);
  return html.replace(find, to); // "to" is a function, so "$" in the content is left alone
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const setContent = (html, attr, name, value) =>
  swap(html, new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*`), (_, start) => start + esc(value));

/** The template with this page's own title, description, address and preview. */
const withHead = (page) => {
  const url = siteUrl + (page.path === "/" ? "/" : encodeURI(page.path));
  let html = swap(template, /<title>[^<]*/, () => `<title>${esc(page.title)}`);
  html = swap(html, /(<link\s+rel="canonical"\s+href=")[^"]*/, (_, start) => start + url);
  html = setContent(html, "name", "description", page.description);
  html = setContent(html, "property", "og:title", page.title);
  html = setContent(html, "property", "og:description", page.description);
  html = setContent(html, "property", "og:url", url);
  if (page.image) html = setContent(html, "property", "og:image", new URL(page.image, siteUrl).href);
  if (page.structuredData) {
    const json = JSON.stringify(page.structuredData).replace(/</g, "\\u003c");
    html = swap(html, /<\/head>/, () => `  <script type="application/ld+json" data-faq>${json}</script>\n  </head>`);
  }
  return html;
};

for (const page of pages) {
  const body = render(page.path);
  if (body.replace(/<[^>]+>/g, "").trim().length < 200) throw new Error(`${page.path} rendered almost no text`);
  // "/shows" is written as shows.html, so its address has no trailing slash.
  const file = page.path === "/" ? "dist/index.html" : `dist${page.path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, swap(withHead(page), /<div id="root"><\/div>/, () => ROOT.replace("><", () => `>${body}<`)));
}

// Any other address gets a page with no content, and the app then shows its own "not found".
const shell = swap(template, /\s*<link\s+rel="canonical"[^>]*>/, () => "");
writeFileSync("dist/404.html", swap(shell, /<\/head>/, () => '  <meta name="robots" content="noindex" />\n  </head>'));

rmSync("dist-ssr", { recursive: true });
console.log(`Prerendered ${pages.length} page${pages.length === 1 ? "" : "s"}`);

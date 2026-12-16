import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE_URL, metaForPath } from "../lib/pageMeta";

/** Find-or-create a head tag so the static defaults in index.html get updated rather than duplicated. */
function upsert(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const newTag = (tag: string, attr: string, value: string) => () => {
  const el = document.createElement(tag);
  el.setAttribute(attr, value);
  return el;
};

const setMeta = (attr: "name" | "property", key: string, content: string) =>
  upsert(`meta[${attr}="${key}"]`, newTag("meta", attr, key), "content", content);

/** Keeps the document title, description, canonical and social tags in sync with the current route. */
const Seo = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = metaForPath(pathname);
    const path = pathname.replace(/\/+$/, "") || "/";
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;
    const image = new URL(meta.image ?? "/og-image.jpg", SITE_URL).href;

    document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "robots", meta.noindex ? "noindex" : "index, follow");
    upsert('link[rel="canonical"]', newTag("link", "rel", "canonical"), "href", url);

    setMeta("property", "og:title", meta.title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image);
    setMeta("name", "twitter:title", meta.title);
    setMeta("name", "twitter:description", meta.description);
    setMeta("name", "twitter:image", image);
  }, [pathname]);

  return null;
};

export default Seo;

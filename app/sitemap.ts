import {locales, localizedPath} from "@/i18n/routing";
import type {MetadataRoute} from "next";
import {projects, projectHref} from "@/content/projects/projects";
import {canonicalUrl} from "@/lib/seo";

const routes = ["/", "/after-hours/the-dream", "/about", "/projects", "/speaking", "/writing", "/book", "/book/sample", "/book/press", "/book/faq", "/book/discussion-guide", "/resume", "/contact", "/newsletter", "/company", "/interviews", "/research", "/privacy", "/imprint"];
// Content revision date, not the date on which a crawler requests the sitemap.
const revised = new Set(["/", "/about", "/speaking", "/writing", "/projects", "/resume", "/contact", "/book/press"]);
const lastModified = (path: string) => new Date(path === "/" || path === "/after-hours/the-dream" ? "2026-12-21" : revised.has(path) ? "2026-12-16" : "2026-12-13");

export default function sitemap(): MetadataRoute.Sitemap {
  return [...new Set([...routes, ...projects.map(projectHref)])].flatMap(path => locales.map(locale => ({url: canonicalUrl(localizedPath(path, locale)), lastModified: lastModified(path), alternates: {languages: Object.fromEntries(locales.map(language => [language, canonicalUrl(localizedPath(path, language))]))}})));
}

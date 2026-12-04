import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Every public page meant as a search landing page. Funnel steps (/apply/*), /signup/thanks and
// the gate stay out (they're noindex). No lastModified: a build-time "now" on every URL is
// a signal search engines learn to ignore; the legal pages carry their real date.
const routes = ["/", "/streamers", "/pricing", "/faq", "/signup", "/terms", "/privacy"];
const legal = new Set(["/terms", "/privacy"]);

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({
    url: `${site.url}${path === "/" ? "" : path}`,
    ...(legal.has(path) ? { lastModified: new Date(site.legal.updated) } : {}),
  }));
}

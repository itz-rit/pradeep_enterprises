import { site } from "../lib/db";
export default function robots() {
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/api", "/track", "/apply"] },
    sitemap: site + "/sitemap.xml",
  };
}

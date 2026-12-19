import jobs from "../lib/jobs.json";
import { active } from "../lib/model";
export const dynamic = "force-static";
export default function sitemap() {
  const site = process.env.SITE_URL;
  if (!site) return [];
  return [
    "",
    "about/",
    "jobs/",
    "contact/",
    "benefits/",
    "privacy/",
    ...jobs.filter(active).map((j) => "jobs/" + j.slug + "/"),
  ].map((p) => ({ url: site + "/" + p }));
}

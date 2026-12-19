import jobs from "../lib/jobs.json";
import { origin as site, pages } from "../lib/company";
import { active } from "../lib/model";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    "",
    ...pages.map((p) => p + "/"),
    ...jobs.filter(active).map((j) => "jobs/" + j.slug + "/"),
  ].map((p) => ({ url: site + "/" + p }));
}

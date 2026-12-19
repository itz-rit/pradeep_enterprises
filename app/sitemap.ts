import { site, rows, accepting } from "../lib/db";
import { active } from "../lib/model";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    "",
    "about",
    "jobs",
    "contact",
    "benefits",
    "privacy",
    ...((await accepting())
      ? (await rows("jobs")).filter(active).map((j) => "jobs/" + j.slug)
      : []),
  ].map((path) => ({ url: site + "/" + path }));
}

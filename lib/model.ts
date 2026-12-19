import type jobs from "./jobs.json";
export type Job = (typeof jobs)[number] & {
  created?: string;
  updated?: string;
  published?: string;
};
export const day = (d = new Date()) =>
  new Date(+d + 19800000).toISOString().slice(0, 10);
export const active = (j: Job) =>
  j.status === "Published" && (!j.deadline || j.deadline >= day());
export const pay = (j: Job) =>
  "₹" +
  j.salary.toLocaleString("en-IN") +
  " / month" +
  (j.basic ? " basic" : "");
export const wa = (title = "", number = "919384424222") =>
  "https://wa.me/" +
  number +
  "?text=" +
  encodeURIComponent(
    "Hello Pradeep Enterprises, I am interested in " +
      (title
        ? "applying for the " +
          title +
          " position. Please share the recruitment details."
        : "the job opportunities."),
  );

import type jobs from "./jobs.json";
export type Job = (typeof jobs)[number] & {
  created?: string;
  updated?: string;
  published?: string;
};
export const statuses = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Not Selected",
  "Withdrawn",
] as const;
export const states = ["Draft", "Published", "Closed", "Archived"] as const;
export const fields = [
  "name",
  "mobile",
  "whatsapp",
  "email",
  "location",
  "qualification",
  "experience",
  "company",
  "skills",
  "availability",
  "information",
] as const;
export type Interview = {
  date: string;
  mode: string;
  place: string;
  notes: string;
  approved: boolean;
  state: string;
};
export type Candidate = Record<(typeof fields)[number], string> & {
  id: string;
  job: string;
  title: string;
  reference: string;
  resume: string;
  created: string;
  updated: string;
  consent: string;
  status: string;
  archived: boolean;
  history: { status: string; date: string; actor: string }[];
  notes: string[];
  interviews: Interview[];
};
export const day = (d = new Date()) =>
  new Date(+d + 19800000).toISOString().slice(0, 10);
export const date = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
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

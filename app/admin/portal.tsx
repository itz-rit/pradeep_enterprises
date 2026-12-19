"use client";
import Link from "next/link";
import { useState } from "react";
import dynamic from "next/dynamic";
import {
  Menu,
  Bell,
  Calendar,
  Briefcase,
  ChartColumn,
  Inbox,
  Settings,
  Check,
  Star,
  Download,
} from "lucide-react";
import { Logo } from "../ui";
import { Form, labels } from "../forms";
import {
  date,
  day,
  fields,
  states,
  statuses,
  pay,
  type Candidate,
  type Job,
} from "../../lib/model";
const Charts = dynamic(() => import("./charts"), { ssr: false });
const admin = "/admin/",
  apps = admin + "applications/";
const links = [
  "dashboard",
  "jobs",
  "applications",
  "shortlisted",
  "interviews",
  "selected",
  "reports",
  "settings",
  "account",
  "reset-password",
];
const titles = [
  "Dashboard",
  "Job Vacancies",
  "Applications",
  "Shortlisted",
  "Interviews",
  "Selected Candidates",
  "Reports",
  "Recruitment Settings",
  "Account Settings",
  "Change Password",
];
const options = (values: readonly string[]) =>
  values.map((s) => <option key={s}>{s}</option>);
function Resume({ a }: { a: Candidate }) {
  return a.resume ? (
    <a href={"/api?id=" + a.id}>
      <Download /> Résumé
    </a>
  ) : (
    <>No résumé</>
  );
}
function Status({ value }: { value?: string }) {
  return (
    <label>
      Change status
      <select name="status" defaultValue={value}>
        {options(statuses)}
      </select>
    </label>
  );
}
function Applicants({ all, query }: { all: Candidate[]; query: string }) {
  const [q, Q] = useState(query),
    [role, R] = useState(""),
    [status, S] = useState(""),
    [when, W] = useState(""),
    [page, P] = useState(0),
    [archived, A] = useState(false);
  const keys = [
    "reference",
    "name",
    "mobile",
    "title",
    "experience",
    "created",
    "status",
  ] as const;
  const [key, K] = useState<(typeof keys)[number]>("created"),
    [dir, D] = useState(-1);
  const list = all
    .filter(
      (a) =>
        a.archived === archived &&
        (!role || a.title === role) &&
        (!status || a.status === status) &&
        (!when || day(new Date(a.created)) === when) &&
        [a.name, a.reference, a.mobile]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) => dir * a[key].localeCompare(b[key]));
  function csv() {
    const content = [keys, ...list.map((a) => keys.map((k) => a[k]))]
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              (/^[\s]*[=+@-]|^[\t\r\n]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const a = document.createElement("a");
    a.download = "applications.csv";
    a.href = URL.createObjectURL(
      new Blob(["\uFEFF", content], { type: "text/csv" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <div className="card stack">
      <div className="row filters" onChange={() => P(0)}>
        <input
          aria-label="Search applicants"
          placeholder="Name, mobile or reference"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <select aria-label="Role" onChange={(e) => R(e.target.value)}>
          <option value="">All roles</option>
          {options([...new Set(all.map((a) => a.title))])}
        </select>
        <select aria-label="Status filter" onChange={(e) => S(e.target.value)}>
          <option value="">All statuses</option>
          {options(statuses)}
        </select>
        <input
          type="date"
          aria-label="Application date"
          onChange={(e) => W(e.target.value)}
        />
        <label>
          <input type="checkbox" onChange={() => A(!archived)} /> Archived
        </label>
        <button onClick={csv}>Export CSV</button>
      </div>
      {!list.length ? (
        <p>No applications match this view.</p>
      ) : (
        <Form
          op="status"
          label="Update selected"
          confirmText="Change the selected candidates’ visible status?"
        >
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Pick</th>
                  {keys.map((s, i) => (
                    <th key={s}>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => {
                          K(s);
                          D(-dir);
                        }}
                      >
                        {
                          [
                            "Reference",
                            "Name",
                            "Mobile",
                            "Position",
                            "Experience",
                            "Applied",
                            "Status",
                          ][i]
                        }{" "}
                        {s === key ? (dir === 1 ? "↑" : "↓") : ""}
                      </button>
                    </th>
                  ))}
                  <th>Résumé</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.slice(page * 10, page * 10 + 10).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={"Select " + a.name}
                        name="id"
                        value={a.id}
                      />
                    </td>
                    {keys.map((k) => (
                      <td key={k}>
                        {k === "created" ? (
                          date(a.created)
                        ) : k === "name" ? (
                          <a href={apps + a.id}>{a.name}</a>
                        ) : (
                          a[k]
                        )}
                      </td>
                    ))}
                    <td>
                      <Resume a={a} />
                    </td>
                    <td>
                      <a href={apps + a.id}>Review</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row">
            <button type="button" disabled={!page} onClick={() => P(page - 1)}>
              Previous
            </button>
            {page + 1} / {Math.ceil(list.length / 10)}
            <button
              type="button"
              disabled={page * 10 + 10 >= list.length}
              onClick={() => P(page + 1)}
            >
              Next
            </button>
          </div>
          <Status />
        </Form>
      )}
    </div>
  );
}
function Editor({ j }: { j?: Job }) {
  const [preview, set] = useState<Job>();
  return (
    <div className="card">
      <Form
        label="Save vacancy"
        op="job"
        to="/admin/jobs"
        confirmText="Save these vacancy details and publication status?"
      >
        <input type="hidden" name="id" value={j?.id || ""} />
        {(
          [
            "title",
            "slug",
            "description",
            "salary",
            "experience",
            "location",
            "responsibilities",
            "skills",
            "training",
            "deadline",
          ] as const
        ).map((k) => (
          <label className="capitalize" key={k}>
            {k}
            {k === "responsibilities" ? " (one per line)" : ""}
            {["responsibilities", "description"].includes(k) ? (
              <textarea
                name={k}
                rows={5}
                required={k === "responsibilities"}
                defaultValue={j?.[k]}
              />
            ) : (
              <input
                name={k}
                required={!["skills", "training", "deadline"].includes(k)}
                pattern={k === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : undefined}
                type={
                  k === "salary" ? "number" : k === "deadline" ? "date" : "text"
                }
                defaultValue={j?.[k]}
              />
            )}
          </label>
        ))}
        <label>
          <input type="checkbox" name="basic" defaultChecked={j?.basic} /> Basic
          monthly salary
        </label>
        <label>
          <input
            type="checkbox"
            name="incentive"
            defaultChecked={j?.incentive}
          />{" "}
          Eligible for incentives
        </label>
        <label>
          Publication status
          <select name="status" defaultValue={j?.status}>
            {options(states)}
          </select>
        </label>
        <button
          type="button"
          className="secondary"
          onClick={(e) => {
            const f = new FormData(e.currentTarget.form!);
            set({
              ...Object.fromEntries(f),
              salary: Number(f.get("salary")),
              basic: f.has("basic"),
            } as unknown as Job);
          }}
        >
          Preview
        </button>
        {preview && (
          <div className="card mint whitespace-pre-line">
            <h2>{preview.title}</h2>
            {pay(preview)} · {preview.location} · {preview.experience}
            <p>{preview.description}</p>
            {preview.responsibilities}
            <p>
              {preview.skills} {preview.training}
            </p>
          </div>
        )}
      </Form>
    </div>
  );
}
function Vacancies({ jobs, all }: { jobs: Job[]; all: Candidate[] }) {
  const [q, Q] = useState(""),
    [s, S] = useState("");
  return (
    <>
      <div className="row filters">
        <input
          aria-label="Search vacancies"
          placeholder="Search vacancies"
          onChange={(e) => Q(e.target.value)}
        />
        <select
          aria-label="Publication status"
          onChange={(e) => S(e.target.value)}
        >
          <option value="">All statuses</option>
          {options(states)}
        </select>
        <Link className="btn" href="/admin/jobs/new">
          New vacancy
        </Link>
      </div>
      {jobs
        .filter(
          (j) =>
            j.title.toLowerCase().includes(q.toLowerCase()) &&
            (!s || j.status === s),
        )
        .map((j) => (
          <div className="job row" key={j.id}>
            <div className="grow">
              <h3>{j.title}</h3>
              {pay(j)} · {all.filter((a) => a.job === j.id).length} applicants
              <br />
              <small>
                Created {date(j.created!)} · Updated{" "}
                {date(j.updated || j.created!)}
              </small>
            </div>
            {j.status}
            <a href={"/admin/jobs/" + j.id + "/edit"}>Edit</a>
          </div>
        ))}
    </>
  );
}
function Schedule({ all, a }: { all: Candidate[]; a?: Candidate }) {
  const last = a?.interviews.at(-1);
  return (
    <div className="card">
      <h3>Schedule or update interview</h3>
      <Form
        op="interview"
        label="Save interview"
        confirmText="Confirm interview details and visibility?"
      >
        <label>
          Candidate
          <select name="id" required defaultValue={a?.id}>
            {all.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {x.reference}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date and time (IST)
          <input
            required
            type="datetime-local"
            name="date"
            defaultValue={
              last
                ? new Date(+new Date(last.date) + 19800000)
                    .toISOString()
                    .slice(0, 16)
                : ""
            }
          />
        </label>
        <label>
          Mode
          <input required name="mode" defaultValue={last?.mode} />
        </label>
        <label>
          Location or meeting link
          <input required name="place" defaultValue={last?.place} />
        </label>
        <label>
          Recruiter notes
          <textarea name="notes" defaultValue={last?.notes} />
        </label>
        <label>
          State
          <select name="state">
            {options(["Scheduled", "Cancelled", "Completed"])}
          </select>
        </label>
        <label>
          <input type="checkbox" name="approved" /> Show details to candidate
        </label>
      </Form>
    </div>
  );
}
function Profile({ a }: { a: Candidate }) {
  const id = <input type="hidden" name="id" value={a.id} />;
  return (
    <>
      <div className="card stack">
        <h2>
          {a.name} · {a.title}
        </h2>
        {a.reference} · {a.status}
        <div className="row">
          <Resume a={a} />
          <a href={"tel:+91" + a.mobile}>Call</a>
          <a href={"https://wa.me/91" + (a.whatsapp || a.mobile)}>WhatsApp</a>
        </div>
        <div className="gridCards">
          {fields.map((k, i) => (
            <div key={k}>
              <b>{labels[i]}</b>
              <br />
              {a[k] || "—"}
            </div>
          ))}
        </div>
        <Form
          op="status"
          label="Update status"
          confirmText="Change candidate-visible status?"
        >
          {id}
          <Status value={a.status} />
        </Form>
        <Form
          op="archive"
          label={a.archived ? "Restore" : "Archive"}
          confirmText="Change archive state?"
        >
          {id}
        </Form>
        <h3>Application history</h3>Consent recorded {date(a.consent)} IST ?
        Updated {date(a.updated)} IST
        {a.history.map((h, i) => (
          <div key={i}>
            {date(h.date)} · {h.status} · {h.actor}
          </div>
        ))}
        <h3>Internal notes</h3>
        {a.notes.map((n, i) => (
          <div key={i}>{n}</div>
        ))}
        <Form op="note" label="Add note">
          {id}
          <textarea aria-label="Internal note" name="note" required />
        </Form>
        <h3>Interview history</h3>
        {a.interviews.map((x, i) => (
          <div key={i}>
            {date(x.date)} IST · {x.state} · {x.mode} · {x.place} · {x.notes}{" "}
            {x.approved &&
              x.state === "Scheduled" &&
              i === a.interviews.length - 1 && (
                <a
                  href={
                    "https://wa.me/91" +
                    (a.whatsapp || a.mobile) +
                    "?text=" +
                    encodeURIComponent(
                      "Pradeep Enterprises invites you to interview for " +
                        a.title +
                        " on " +
                        date(x.date) +
                        " IST · " +
                        x.mode +
                        " · " +
                        x.place,
                    )
                  }
                >
                  Prepare WhatsApp invitation
                </a>
              )}
          </div>
        ))}
      </div>
      <Schedule all={[a]} a={a} />
    </>
  );
}
function Interviews({
  all,
  calendar = false,
}: {
  all: Candidate[];
  calendar?: boolean;
}) {
  const [when, W] = useState("");
  const upcoming = all
    .map((a) => ({ a, i: a.interviews.at(-1) }))
    .filter(
      ({ i }) =>
        i?.state === "Scheduled" &&
        (when
          ? day(new Date(i.date)) === when
          : new Date(i.date) >= new Date()),
    )
    .sort((a, b) => a.i!.date.localeCompare(b.i!.date));
  return (
    <div className="card">
      <h3>Upcoming interviews</h3>
      {calendar && (
        <label>
          Calendar · IST
          <input type="date" onChange={(e) => W(e.target.value)} />
        </label>
      )}
      {!upcoming.length && <p>No interviews scheduled.</p>}
      {upcoming.map(({ a, i }) => (
        <p key={a.id}>
          <a href={apps + a.id}>{a.name}</a> · {date(i!.date)} IST · {i!.mode}
        </p>
      ))}
    </div>
  );
}
export function Portal({
  path,
  email,
  jobs,
  candidates,
  accept,
  query,
}: {
  path: string[];
  email: string;
  jobs: Job[];
  candidates: Candidate[];
  accept: boolean;
  query: string;
}) {
  const [open, O] = useState(false),
    [page, id] = path,
    all = candidates.filter((a) => !a.archived).reverse(),
    a = all.find((x) => x.status === "Submitted"),
    candidate = candidates.find((x) => x.id === id);
  return (
    <main className="admin stack" key={page}>
      <aside className={"sidebar " + (open ? "open" : "")}>
        <Logo />
        {links.map((s, i) => {
          const Icon = [
            ChartColumn,
            Briefcase,
            Inbox,
            Star,
            Calendar,
            Check,
            ChartColumn,
            Settings,
            Settings,
            Settings,
          ][i];
          return (
            <a
              key={s}
              aria-current={page === s ? "page" : undefined}
              href={admin + s}
            >
              <Icon /> {titles[i]}
            </a>
          );
        })}
        <Link href="/">View Website</Link>
        <Form op="logout" to="/admin/login" label="Logout">
          {null}
        </Form>
      </aside>
      <div className="row">
        <button
          className="menu"
          aria-label="Toggle sidebar"
          onClick={() => O(!open)}
        >
          <Menu />
        </button>
        <div className="grow">Welcome · {day()} IST</div>
        <form action="/admin/applications">
          <input
            name="q"
            placeholder="Search candidates"
            aria-label="Search candidates"
          />
        </form>
        <a aria-label="Latest submission" href={a ? apps + a.id : apps}>
          <Bell /> {all.filter((x) => x.status === "Submitted").length}
        </a>
        <Link href="/admin/account">{email.slice(0, 2).toUpperCase()}</Link>
      </div>
      <h1>{titles[links.indexOf(page)]}</h1>
      {["dashboard", "reports"].includes(page) && (
        <>
          <Charts jobs={jobs} all={all} />
          <div className="card">
            <h3>Recent applications</h3>
            {all.length
              ? all.slice(0, 6).map((a) => (
                  <p key={a.id}>
                    <a href={apps + a.id}>{a.name}</a> · {a.title} · {a.status}
                  </p>
                ))
              : "No applications yet."}
          </div>
          <Interviews all={all} />
        </>
      )}
      {page === "jobs" &&
        (id ? (
          <Editor j={jobs.find((j) => j.id === id)} />
        ) : (
          <Vacancies jobs={jobs} all={candidates} />
        ))}
      {["applications", "selected", "shortlisted"].includes(page) &&
        (id ? (
          candidate ? (
            <Profile a={candidate} />
          ) : (
            <p>Application unavailable.</p>
          )
        ) : (
          <Applicants
            all={candidates.filter(
              (a) => page === "applications" || a.status.toLowerCase() === page,
            )}
            query={query}
          />
        ))}
      {page === "interviews" && (
        <>
          <Interviews all={all} calendar />
          {all.length > 0 && <Schedule all={all} />}
        </>
      )}
      {page === "settings" && (
        <Form
          op="settings"
          label="Save settings"
          confirmText="Update public application availability?"
        >
          <label>
            <input name="accept" type="checkbox" defaultChecked={accept} />{" "}
            Accept applications and display published jobs
          </label>
        </Form>
      )}
      {page === "account" && (
        <div className="card stack">
          {email}
          <Link href="/admin/reset-password">Change password</Link>
        </div>
      )}
    </main>
  );
}

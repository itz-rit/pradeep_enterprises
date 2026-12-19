"use client";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { fields, wa, date, type Job, type Interview } from "../lib/model";
import { CopyButton } from "./ui";
import { Upload } from "lucide-react";
type Result = {
  error?: string;
  reference?: string;
  title?: string;
  created?: string;
  updated?: string;
  history?: { status: string; date: string }[];
  interview?: Interview;
};
export function Form({
  children,
  op,
  to,
  confirmText,
  label,
  onDone,
}: {
  children: ReactNode;
  op: string;
  to?: string;
  confirmText?: string;
  label: string;
  onDone?: (r: Result) => void;
}) {
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [busy, B] = useState(false),
    [error, E] = useState(""),
    [progress, P] = useState(0);
  return (
    <form
      method="post"
      action="/api"
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (busy || (confirmText && !confirm(confirmText))) return;
        const f = new FormData(e.currentTarget);
        f.set("op", op);
        if (op === "reset")
          f.set(
            "token",
            new URLSearchParams(location.hash.slice(1)).get("access_token") ||
              "",
          );
        B(true);
        E("");
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api");
        xhr.upload.onprogress = (e) =>
          P(Math.round((100 * e.loaded) / e.total));
        xhr.onloadend = () => {
          B(false);
          let r: Result;
          try {
            r = JSON.parse(xhr.responseText);
          } catch {
            E("Connection failed. Please retry.");
            return;
          }
          if (r.error) {
            E(r.error);
            return;
          }
          if (onDone) onDone(r);
          else if (to) location.assign(to);
          else location.reload();
        };
        xhr.send(f);
      }}
    >
      {children}
      {error && <span role="alert">{error}</span>}
      {busy && <progress max="100" value={progress} />}
      <button disabled={busy || !ready}>{busy ? "Please wait…" : label}</button>
    </form>
  );
}
export function Auth({ mode }: { mode: string }) {
  const [show, S] = useState(false),
    [sent, D] = useState(false);
  return sent ? (
    <p role="status">
      If your account is eligible, check your inbox for a recovery link.
    </p>
  ) : (
    <Form
      op={mode}
      label={
        mode === "login"
          ? "Sign in"
          : mode === "forgot"
            ? "Send recovery email"
            : "Update password"
      }
      to={mode === "login" ? "/admin/dashboard" : "/admin/login"}
      onDone={mode === "forgot" ? () => D(true) : undefined}
    >
      {mode !== "reset" && (
        <label>
          Email address
          <input type="email" name="email" required />
        </label>
      )}
      {mode !== "forgot" && (
        <>
          <label>
            {mode === "reset" ? "New password (12+ characters)" : "Password"}
            <input
              type={show ? "text" : "password"}
              name="password"
              required
              minLength={mode === "reset" ? 12 : 1}
            />
          </label>
          <label>
            <input type="checkbox" onChange={() => S(!show)} /> Show password
          </label>
        </>
      )}
    </Form>
  );
}
export function Track() {
  const [a, A] = useState<Result>();
  return (
    <div className="card" onChange={() => A(undefined)}>
      <Form op="track" label="Track Application" onDone={A}>
        <label>
          Application reference
          <input name="reference" required />
        </label>
        <label>
          Registered mobile number
          <input
            name="mobile"
            inputMode="numeric"
            pattern="[6-9][0-9]{9}"
            required
          />
        </label>
      </Form>
      {a && (
        <section aria-live="polite">
          <h2>{a.title}</h2>Applied {date(a.created!)} · Updated{" "}
          {date(a.updated!)} IST
          {a.history?.map((h, i) => (
            <p className="timeline" key={i}>
              <b>{h.status}</b> · {date(h.date)}
            </p>
          ))}
          {a.interview && (
            <div className="mint card">
              {a.interview.state} · {date(a.interview.date)} IST ·{" "}
              {a.interview.mode} · {a.interview.place}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
export const labels = [
  "Full name",
  "Mobile number",
  "WhatsApp number",
  "Email address",
  "Current location",
  "Educational qualification",
  "Work experience",
  "Previous company",
  "Relevant technical skills",
  "Availability to join",
  "Additional information",
];
export function Apply({ job }: { job: Job }) {
  const [step, S] = useState(0),
    [ref, R] = useState(""),
    [file, F] = useState(""),
    [error, E] = useState("");
  const { register, getValues } = useForm();
  const input = useRef<HTMLInputElement>(null),
    [id, setId] = useState("");
  const check = () => {
    const el = input.current!,
      f = el.files?.[0];
    if (f && (f.type !== "application/pdf" || f.size > 3145728)) {
      el.value = "";
      F("");
      E("Choose a PDF up to 3 MB.");
      return;
    }
    E("");
    F(f?.name || "");
  };
  if (ref)
    return (
      <div className="card stack">
        <h2>Application submitted</h2>Save your reference for tracking.
        <strong>{ref}</strong>
        <CopyButton label="Copy Reference" value={ref} />
        <Link className="btn" href="/track">
          Track Application
        </Link>
        <a href={wa(job.title)}>WhatsApp Recruitment</a>
      </div>
    );
  return (
    <div
      className="card"
      onSubmitCapture={(e) => {
        if (step < 3) {
          e.preventDefault();
          e.stopPropagation();
          if (!id) setId(crypto.randomUUID());
          if (!error || step !== 2) S(step + 1);
        }
      }}
    >
      <small>Step {step + 1} of 4</small>
      <progress value={step + 1} max={4} />
      <h2>
        {
          [
            "Personal details",
            "Professional details",
            "Résumé upload",
            "Review and submit",
          ][step]
        }
      </h2>
      <Form
        op="apply"
        label={step === 3 ? "Submit application" : "Continue"}
        onDone={(r) => R(r.reference!)}
      >
        <input type="hidden" name="job" value={job.id} />
        <input type="hidden" name="id" value={id} />
        {fields.map((k, i) => (
          <label key={k} hidden={step !== (i < 5 ? 0 : 1)}>
            {labels[i]}
            {[0, 1, 4].includes(i) ? " *" : " (optional)"}
            <input
              {...register(k)}
              maxLength={2000}
              required={[0, 1, 4].includes(i)}
              type={i === 3 ? "email" : i === 1 || i === 2 ? "tel" : "text"}
              pattern={i === 1 || i === 2 ? "[6-9][0-9]{9}" : undefined}
              placeholder={i === 1 || i === 2 ? "10 digits without +91" : ""}
            />
          </label>
        ))}
        <label hidden={step !== 2} className="drop">
          <Upload />
          Drop or browse for a PDF up to 3 MB (optional)
          <input
            type="file"
            ref={input}
            name="resume"
            accept="application/pdf"
            onChange={check}
          />
        </label>
        {error && <span role="alert">{error}</span>}
        {step === 2 && file && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              input.current!.value = "";
              check();
            }}
          >
            Remove {file}
          </button>
        )}
        {step === 3 && (
          <>
            <dl>
              {fields.map((k, i) => (
                <div className="job" key={k}>
                  {labels[i]}
                  <b>{getValues(k) || "—"}</b>
                </div>
              ))}
              Résumé · {file || "None"}
            </dl>
            <label>
              <input name="consent" type="checkbox" required /> I consent to
              Pradeep Enterprises using these details for recruitment.{" "}
              <Link target="_blank" href="/privacy">
                Privacy information
              </Link>
            </label>
          </>
        )}
        {step > 0 && (
          <button
            type="button"
            className="secondary"
            onClick={() => S(step - 1)}
          >
            Back
          </button>
        )}
      </Form>
    </div>
  );
}

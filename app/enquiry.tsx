"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MessageCircle, Copy, X, ArrowRight } from "lucide-react";
import {
  contacts,
  privacy,
  whatsapp,
  numberFor,
  appliances,
} from "../lib/company";
import businesses from "../lib/businesses.json";
import jobs from "../lib/jobs.json";
import { active } from "../lib/model";

const types = ["Job", "Business", "Service", "General"] as const;
type Kind = (typeof types)[number];
type Selection = {
  kind: Kind;
  business?: string;
  position?: string;
  appliance?: string;
};
type Fields = Record<string, string>;
const choices: Record<string, string[]> = {
  Business: businesses.map((b) => b.name),
  Position: [...jobs.filter(active).map((j) => j.title), "Other Opportunities"],
  Experience: [
    "Fresher",
    "Less than 6 months",
    "6 months to 1 year",
    "1–2 years",
    "2–5 years",
    "More than 5 years",
  ],
  Availability: [
    "Immediately",
    "Within 7 days",
    "Within 15 days",
    "Within 30 days",
    "Other",
  ],
  Appliance: appliances,
};
const labels: Record<string, string> = {
  Mobile: "Mobile Number",
  Qualification: "Educational Qualification",
  Availability: "Availability to Join",
  Position: "Interested Job Position",
  Additional: "Additional Message (optional)",
  Appliance: "Appliance Type",
  Brand: "Appliance Brand",
  Model: "Model Number (optional)",
  Issue: "Problem Description",
  Details: "Enquiry Details",
};
const fields: Record<Kind, string[]> = {
  Job: [
    "Location",
    "Business",
    "Position",
    "Qualification",
    "Experience",
    "Availability",
    "Additional",
  ],
  Service: ["Location", "Appliance", "Brand", "Model", "Issue"],
  Business: ["Location", "Business", "Details"],
  General: ["Subject", "Message"],
};
function compose(kind: Kind, v: Fields) {
  const lines = (keys: string[]) =>
    keys.map((k) => k + ": " + (v[k]?.trim() || "Not provided")).join("\n");
  const intro = "Hello Pradeep Enterprises,\n\n";
  const common = ["Name", "Mobile", ...fields[kind]];
  if (kind === "Job")
    return (
      intro +
      "I am interested in applying for a job.\n\n*Candidate Details*\n\n" +
      lines(common.slice(0, -1)) +
      "\n\nAdditional Information:\n" +
      (v.Additional?.trim() || "None") +
      "\n\nPlease share the recruitment process and interview details.\n\nThank you."
    );
  if (kind === "Service")
    return (
      intro +
      "I would like to enquire about appliance service.\n\n" +
      lines(common) +
      "\n\nPlease share the service availability and further details."
    );
  return (
    intro +
    (kind === "Business"
      ? "I would like to enquire about " + v.Business + ".\n\n"
      : "") +
    lines(common) +
    "\n\nThank you."
  );
}
export function Enquire({
  children,
  className = "btn",
  ...selection
}: Selection & { children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={(e) => {
        e.currentTarget.closest("dialog")?.close();
        window.dispatchEvent(
          new CustomEvent("prepare-enquiry", { detail: selection }),
        );
      }}
    >
      {children}
    </button>
  );
}
export function Enquiry({
  initial,
  inline = false,
}: {
  initial: Selection;
  inline?: boolean;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    root = useRef<HTMLDivElement>(null);
  const [selection, set] = useState(initial),
    [version, reset] = useState(0);
  useEffect(() => {
    function open(event: Event) {
      set((event as CustomEvent<Selection>).detail);
      reset((n) => n + 1);
      if (!inline) modal.current?.showModal();
      requestAnimationFrame(() => {
        root.current?.focus({ preventScroll: true });
        root.current?.scrollIntoView({ block: "start" });
      });
    }
    window.addEventListener("prepare-enquiry", open);
    return () => window.removeEventListener("prepare-enquiry", open);
  }, [inline]);
  const form = (
    <div ref={root} id="enquiry" tabIndex={-1}>
      <Conversation key={version} initial={selection} />
    </div>
  );
  return inline ? (
    <section>{form}</section>
  ) : (
    <dialog
      className="enquiry-modal"
      aria-label="WhatsApp enquiry"
      ref={modal}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      onClose={() => reset((n) => n + 1)}
    >
      <button
        className="secondary business-close"
        aria-label="Close enquiry"
        onClick={() => modal.current?.close()}
      >
        <X />
      </button>
      {form}
    </dialog>
  );
}
function Conversation({ initial }: { initial: Selection }) {
  const [kind, K] = useState(initial.kind);
  const [v, V] = useState<Fields>({
    Position: initial.position || "",
    Business:
      initial.business || (initial.kind === "Job" ? businesses[0].name : ""),
    Appliance: initial.appliance || "",
  });
  const [preview, P] = useState(false),
    [errors, E] = useState<Fields>({}),
    [copy, C] = useState("Copy Message");
  const keys = ["Name", "Mobile", ...fields[kind]];
  const contact = kind === "Job" ? contacts.Recruitment : contacts.Primary;
  const message = compose(kind, v);
  function label(k: string) {
    if (k === "Name") return kind === "Service" ? "Customer Name" : "Full Name";
    if (k === "Business")
      return kind === "Job" ? "Interested Business" : "Select Business";
    if (k === "Location" && kind === "Job") return "Current Location";
    return labels[k] || k;
  }
  function validate() {
    const issues: Fields = {};
    for (const k of keys) {
      const value = v[k]?.trim() || "";
      if (!value && !["Additional", "Model"].includes(k))
        issues[k] = "Please complete this field.";
      else if (
        k === "Mobile" &&
        !/^(?:\+?91)?[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ""))
      )
        issues[k] = "Enter a 10-digit Indian mobile number.";
      else if (k === "Name" && !/^[\p{L}][\p{L}\p{M}\s.'’\-]*$/u.test(value))
        issues[k] = "Enter your name using letters.";
    }
    E(issues);
    const first = Object.keys(issues)[0];
    if (first) document.getElementById("field-" + first)?.focus();
    else {
      P(true);
      C("Copy Message");
      requestAnimationFrame(() => document.getElementById("draft")?.focus());
    }
  }
  return (
    <div className="conversation card">
      <div className="mint pitch">
        <MessageCircle />
        <h2>Let’s start a conversation.</h2>
        <p>
          Share a few details about yourself and connect directly with our team
          through WhatsApp.
        </p>
        <a href={"tel:+" + numberFor(contacts.Recruitment)}>
          Recruitment +91 {contacts.Recruitment}
        </a>
        <Image
          width={480}
          height={270}
          src="/businesses/appliances.webp"
          alt="Air conditioner, refrigerator and washing machine"
        />
        <small>{privacy}</small>
      </div>
      <div className="enquiry-body">
        {preview ? (
          <div className="stack" id="draft" tabIndex={-1}>
            <h3>Review your message</h3>
            <b>WhatsApp · +91 {contact}</b>
            <pre>{message}</pre>
            <div className="row">
              <button className="secondary" onClick={() => P(false)}>
                Edit details
              </button>
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(message);
                    C("Copied");
                  } catch {
                    C("Select and copy the preview");
                  }
                }}
              >
                <Copy />
                {copy}
              </button>
            </div>
            <a
              className="btn"
              target="_blank"
              rel="noopener noreferrer"
              href={whatsapp(numberFor(contact), message)}
            >
              Continue to WhatsApp <ArrowRight />
            </a>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              validate();
            }}
          >
            <div className="segments" role="group" aria-label="Enquiry type">
              {types.map((t) => (
                <button
                  type="button"
                  aria-pressed={t === kind}
                  key={t}
                  onClick={() => {
                    K(t);
                    E({});
                  }}
                >
                  {t} Enquiry
                </button>
              ))}
            </div>
            <div key={kind} className="field-grid">
              {keys.map((k) => {
                const props = {
                  id: "field-" + k,
                  required: !["Additional", "Model"].includes(k),
                  value: v[k] || "",
                  "aria-invalid": !!errors[k],
                  "aria-describedby": errors[k] ? "error-" + k : undefined,
                  onChange: (
                    e: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
                    >,
                  ) => {
                    V({ ...v, [k]: e.target.value });
                    E({ ...errors, [k]: "" });
                  },
                };
                const long = [
                  "Additional",
                  "Message",
                  "Issue",
                  "Details",
                ].includes(k);
                return (
                  <label key={k} className={long ? "wide" : ""}>
                    {label(k)}
                    {choices[k] ? (
                      <select {...props}>
                        <option value="">Choose an option</option>
                        {choices[k].map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    ) : long ? (
                      <textarea {...props} rows={3} maxLength={600} />
                    ) : (
                      <input
                        {...props}
                        type={k === "Mobile" ? "tel" : "text"}
                        maxLength={k === "Mobile" ? 18 : 100}
                      />
                    )}
                    {errors[k] && (
                      <small id={"error-" + k} role="alert">
                        {errors[k]}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>
            <button className="w-full">
              Preview message <ArrowRight />
            </button>
          </form>
        )}
        <button
          type="button"
          className="clear-form"
          onClick={() => {
            V({});
            E({});
            P(false);
          }}
        >
          Clear Form
        </button>
      </div>
    </div>
  );
}

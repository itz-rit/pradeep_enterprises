"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Link2 } from "lucide-react";
import groups from "../lib/faq.json";
import { contacts, benefits, incentive } from "../lib/company";
import { type Job, pay } from "../lib/model";
import businesses from "../lib/businesses.json";
import { Enquire } from "./enquiry";
export function FAQ({
  jobs,
  mode = "all",
}: {
  jobs: Job[];
  mode?: "all" | "home" | "service";
}) {
  const [query, Q] = useState(""),
    [category, C] = useState(""),
    [expanded, E] = useState<string[]>([]);
  const trainee = jobs.find((j) => j.slug === "helper-service-trainee");
  const dynamic: Record<string, string> = {
    entry: trainee
      ? "Yes. " +
        trainee.title +
        " is an entry-level opportunity with training " +
        trainee.training.toLowerCase() +
        "."
      : "Ask recruitment about entry-level roles.",
    training: trainee
      ? "Training is " +
        trainee.training.toLowerCase() +
        " for the " +
        trainee.title +
        " position."
      : "Ask recruitment about training opportunities.",
    experience:
      "Experience requirements depend on the selected position. " +
      jobs
        .filter((j) => j.experience.startsWith("Minimum"))
        .map((j) => j.title + " ? " + j.experience)
        .join(". "),
    businesses: businesses.map((b) => b.name).join(", ") + ".",
    brands:
      businesses[0].brands +
      " Authorisations and service coverage may vary by product category and territory.",
    roles: jobs.map((j) => j.title).join(", ") || "No current openings.",
    salaries:
      jobs.map((j) => j.title + " · " + pay(j)).join("\n") ||
      "No current openings.",
    recruitment: "Call or WhatsApp +91 " + contacts.Recruitment + ".",
    incentive:
      "All listed positions are eligible for additional performance-based incentives of up to " +
      incentive +
      " per month. The amount depends on individual results and applicable policy.",
    contacts: Object.entries(contacts)
      .map(([label, n]) => label + " · +91 " + n)
      .join("\n"),
    ...Object.fromEntries(
      [0, 1, 2, 4].map((i, k) => ["benefit" + k, benefits[i][1]]),
    ),
  };
  const full = mode === "all";
  const items = groups.flatMap((g, i) =>
    g.questions.map(([q, a], j) => ({
      q,
      a: a.startsWith("@") ? dynamic[a.slice(1)] : a,
      group: g.category,
      id:
        "question-" +
        q
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/-$/, ""),
      i,
      j,
    })),
  );
  const shown = items.filter(({ q, a, group, i, j }) =>
    full
      ? (!category || group === category) &&
        (q + " " + a + " " + group)
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      : mode === "service"
        ? i === 5
        : [0, 1, 2, 5].includes(i) && j === 0,
  );
  useEffect(() => {
    function readHash() {
      const id = location.hash.slice(1);
      if (!id.startsWith("question-")) return;
      Q("");
      C("");
      E([id]);
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView(),
      );
    }
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);
  return (
    <section className="questions">
      {full ? (
        <>
          <h1>How can we help you?</h1>
          <p>
            Find answers to common questions about our company, services, career
            opportunities, employee benefits and recruitment process.
          </p>
          <div className="card stack">
            <div className="row">
              <input
                type="search"
                aria-label="Search questions"
                value={query}
                placeholder="Search questions and answers"
                onChange={(e) => Q(e.target.value)}
              />
              <button
                className="secondary"
                onClick={() => {
                  Q("");
                  C("");
                }}
              >
                Clear search
              </button>
            </div>
            <div className="segments">
              {["", ...groups.map((g) => g.category)].map((g) => (
                <button
                  key={g}
                  aria-pressed={category === g}
                  onClick={() => C(g)}
                >
                  {g || "All topics"}
                </button>
              ))}
            </div>
          </div>
          <div className="row actions">
            <span aria-live="polite">{shown.length} questions</span>
            <button onClick={() => E(shown.map((x) => x.id))}>
              Expand All
            </button>
            <button className="secondary" onClick={() => E([])}>
              Collapse All
            </button>
          </div>
        </>
      ) : (
        <h2>
          {mode === "home" ? "Frequently asked questions" : "Service FAQs"}
        </h2>
      )}
      {!shown.length && (
        <p>No matching questions. Clear search or try a different topic.</p>
      )}
      {shown.map(({ id, q, a, i, group }, idx) => {
        const open = expanded.includes(id);
        return (
          <div key={id}>
            {full && group !== shown[idx - 1]?.group && <h2>{group}</h2>}
            <div id={id} className="question">
              <div className="row">
                <button
                  aria-controls={id + "-answer"}
                  aria-expanded={open}
                  onClick={() =>
                    E(
                      open
                        ? expanded.filter((x) => x !== id)
                        : [...expanded, id],
                    )
                  }
                >
                  {q}
                  <Plus />
                </button>
                <a
                  href={(full ? "" : "/faq/") + "#" + id}
                  aria-label={"Link to " + q}
                >
                  <Link2 />
                </a>
              </div>
              <div className="answer" id={id + "-answer"} inert={!open}>
                <div>
                  <p>{a}</p>
                  {i === 4 && (
                    <Link href="/benefits/#pf">
                      PF eligibility and contribution details
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {full ? (
        <div className="card mint final">
          <h2>Still have questions?</h2>
          <p>Our team is here to help you with your enquiries.</p>
          <div className="row">
            <Enquire kind="General">Ask on WhatsApp</Enquire>
            <Link className="btn secondary" href="/contact">
              Contact Us
            </Link>
          </div>
        </div>
      ) : (
        <Link className="btn secondary final" href="/faq">
          View all FAQs
        </Link>
      )}
    </section>
  );
}

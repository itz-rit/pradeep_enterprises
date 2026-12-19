"use client";
import { useState, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Menu,
  X,
  MessageCircle,
  Search,
  BriefcaseBusiness,
  Copy,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { pay, wa, type Job } from "../lib/model";
export function Logo() {
  return (
    <Link className="logo" href="/">
      <Image src="/icon.svg" width={47} height={42} alt="" />
      Pradeep<span>Enterprises</span>
    </Link>
  );
}
export function Header({ path }: { path: string }) {
  const [open, set] = useState(false);
  return (
    <header>
      <div className="wrap bar">
        <Logo />
        <nav className={open ? "open" : ""} onClick={() => set(false)}>
          {[
            "Home",
            "About Us",
            "Careers",
            "Benefits",
            "Contact",
            "Track Application",
          ].map((s, i) => {
            const url = [
              "/",
              "/about",
              "/jobs",
              "/benefits",
              "/contact",
              "/track",
            ][i];
            return (
              <Link
                key={s}
                aria-current={
                  path === url || (i === 2 && /^\/(apply|jobs)\//.test(path))
                    ? "page"
                    : undefined
                }
                href={url}
              >
                {s}
              </Link>
            );
          })}
        </nav>
        <Link className="btn" href="/jobs">
          Apply Now <ArrowUpRight />
        </Link>
        <button
          className="menu"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function CopyButton({
  value,
  label = "Copy link",
}: {
  value?: string;
  label?: string;
}) {
  const [s, set] = useState(label);
  return (
    <button
      type="button"
      className="secondary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value || location.href);
          set("Copied");
        } catch {
          set("Copy unavailable");
        }
      }}
    >
      <Copy />
      {s}
    </button>
  );
}
export function Share() {
  return (
    <button
      className="secondary"
      onClick={() =>
        navigator.share
          ? navigator.share({ url: location.href }).catch(() => {})
          : window.open(
              "https://wa.me/?text=" + encodeURIComponent(location.href),
            )
      }
    >
      Share job
    </button>
  );
}
export function Hero() {
  const [i, set] = useState(0),
    x = useRef(0);
  const slides = [
    [
      "Build your career",
      "with us.",
      "Join our home appliance service team in Dharmapuri. Explore opportunities in technical services, customer support and business operations.",
      "Split AC, washing machine and refrigerator",
    ],
    [
      "Take your skills",
      "into the field.",
      "Inspect air conditioners, troubleshoot faults and help customers understand their service options.",
      "Open AC and removable filters",
    ],
    [
      "Learn through",
      "hands-on work.",
      "Start as a service trainee. Learn to work with repair tools and assist engineers on appliance service visits.",
      "Multimeter, compressor and repair tools",
    ],
  ];
  const [title, accent, copy] = slides[i];
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="wrap hero"
        onTouchStart={(e) => (x.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = x.current - e.changedTouches[0].clientX;
          if (Math.abs(d) > 55) set((i + (d > 0 ? 1 : 2)) % 3);
        }}
      >
        <div>
          <div className="eyebrow">
            <b /> Careers at Pradeep Enterprises
          </div>
          <motion.div
            key={i}
            initial={{ y: 7 }}
            animate={{ y: 0 }}
            aria-live="polite"
          >
            <h1>
              {title}
              <br />
              <em>{accent}</em>
            </h1>
            <p>{copy}</p>
          </motion.div>
          <div className="row">
            <Link className="btn" href="/jobs">
              Explore Open Roles <ArrowRight />
            </Link>
            <a className="btn secondary" href={wa()}>
              <MessageCircle /> WhatsApp Recruitment
            </a>
          </div>
          <div className="place">
            <MapPin /> Dharmapuri, Tamil Nadu
          </div>
        </div>
        <div className="photos">
          {slides.map((s, k) => (
            <Image
              key={k}
              fill
              sizes="(max-width:850px) 94vw, 46vw"
              priority={!k}
              src={"/" + k + ".webp"}
              alt={s[3]}
              aria-hidden={i !== k}
              style={{ opacity: i === k ? 1 : 0 }}
            />
          ))}
          <div className="controls">
            <button
              aria-label="Previous slide"
              onClick={() => set((i + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            {slides.map((_, k) => (
              <i key={k} className={k === i ? "current" : ""} />
            ))}
            <button aria-label="Next slide" onClick={() => set((i + 1) % 3)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
export function Jobs({
  jobs,
  compact = false,
}: {
  jobs: Job[];
  compact?: boolean;
}) {
  const [q, Q] = useState(""),
    [exp, E] = useState(""),
    [sort, S] = useState(""),
    [low, L] = useState(""),
    [high, H] = useState("");
  const list = jobs
    .filter(
      (j) =>
        [j.title, j.skills, j.responsibilities, j.training]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()) &&
        (!exp || j.experience === exp) &&
        j.salary >= +low &&
        (!high || j.salary <= +high),
    )
    .sort((a, b) =>
      sort
        ? (a.salary - b.salary) * Number(sort)
        : (b.published || b.created || "").localeCompare(
            a.published || a.created || "",
          ),
    );
  return (
    <div>
      {!compact && (
        <>
          <div className="row filters">
            <Search />
            <input
              aria-label="Search jobs"
              placeholder="Title, skill or responsibility"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <input
              type="number"
              aria-label="Minimum salary"
              placeholder="Min ₹"
              value={low}
              onChange={(e) => L(e.target.value)}
            />
            <input
              type="number"
              aria-label="Maximum salary"
              placeholder="Max ₹"
              value={high}
              onChange={(e) => H(e.target.value)}
            />
            <select
              aria-label="Experience"
              value={exp}
              onChange={(e) => E(e.target.value)}
            >
              <option value="">All experience</option>
              {[...new Set(jobs.map((j) => j.experience))].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              aria-label="Order"
              value={sort}
              onChange={(e) => S(e.target.value)}
            >
              <option value="">Most recent</option>
              <option value="-1">Highest salary</option>
              <option value="1">Lowest salary</option>
            </select>
            <button
              className="secondary"
              onClick={() => {
                Q("");
                L("");
                H("");
                E("");
                S("");
              }}
            >
              Clear filters
            </button>
          </div>
          <p aria-live="polite">
            {list.length} open {list.length === 1 ? "role" : "roles"}
          </p>
        </>
      )}
      {!list.length && (
        <div className="card">
          No matching openings. Try another search or check back later.
        </div>
      )}
      {list.map((j) => (
        <article className="row job" key={j.id}>
          <BriefcaseBusiness />
          <div className="grow">
            <h3>{j.title}</h3>
            <small>
              {j.location} · {j.experience}
            </small>
          </div>
          <div className="grow">
            <strong>{pay(j)}</strong>
            <br />
            <small>
              {j.incentive ? "Eligible for incentives" : "No incentives"}
            </small>
          </div>
          <Link href={"/jobs/" + j.slug}>View Details</Link>
          <Link className="btn" href={"/apply/" + j.slug}>
            Apply Now <ArrowUpRight />
          </Link>
          <a href={wa(j.title)} aria-label={"WhatsApp enquiry for " + j.title}>
            <MessageCircle />
          </a>
        </article>
      ))}
    </div>
  );
}

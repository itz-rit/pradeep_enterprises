"use client";
import services from "../lib/services.json";
import businesses from "../lib/businesses.json";
import { Enquire } from "./enquiry";
import { ChevronDown } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Menu,
  X,
  MessageCircle,
  BriefcaseBusiness,
  Copy,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { pay, type Job } from "../lib/model";
export function Logo({ full = false }: { full?: boolean }) {
  if (full)
    return (
      <Link className="w-fit" href="/">
        <Image
          src="/pradeep-logo.png"
          width={144}
          height={180}
          alt="Pradeep Enterprises"
        />
      </Link>
    );
  return (
    <Link className="logo" href="/">
      <Image src="/pradeep-crest.png" width={68} height={68} priority alt="" />
      Pradeep<span>Enterprises</span>
    </Link>
  );
}
const menus: [string, string, string[][]][] = [
  ["Home", "/", []],
  [
    "About Us",
    "/about",
    [
      ["Company Overview", "overview"],
      ["Vision & Mission", "vision"],
      ["Core Values", "values"],
      ["Professional Work Culture", "culture"],
    ],
  ],
  [
    "Our Businesses",
    "/#businesses",
    businesses.map((b) => [b.name, "business-" + b.id]),
  ],
  ["Services", "/services", services.map((s) => [s.title, s.id])],
  [
    "Careers",
    "/jobs",
    [
      ["Current Openings", "openings"],
      ["Why Join Us", "why"],
      ["Trainee Opportunities", "trainee"],
    ],
  ],
  [
    "Benefits",
    "/benefits",
    [
      ["Performance Incentives", "incentives"],
      ["Employee Benefits", "benefits"],
      ["Provident Fund", "pf"],
    ],
  ],
  ["FAQ", "/faq", []],
  ["Contact", "/contact", []],
];
export function Header({
  path,
  position,
}: {
  path: string;
  position?: string;
}) {
  const [open, set] = useState(false),
    [drop, D] = useState("");
  const head = useRef<HTMLElement>(null);
  function close() {
    set(false);
    D("");
  }
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!head.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  return (
    <header
      ref={head}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (drop) {
            head.current
              ?.querySelector<HTMLButtonElement>(
                ".nav-toggle[aria-expanded=true]",
              )
              ?.focus();
            D("");
          } else {
            close();
            head.current?.querySelector<HTMLButtonElement>(".menu")?.focus();
          }
        }
      }}
    >
      <div className="wrap bar">
        <Logo />
        <nav className={open ? "open" : ""} aria-label="Main">
          {menus.map(([name, url, links]) => (
            <div
              key={name}
              className="nav-item"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) D("");
              }}
            >
              <a
                href={url}
                onClick={close}
                aria-current={
                  path === url || (url === "/jobs" && path.startsWith("/jobs/"))
                    ? "page"
                    : undefined
                }
              >
                {name}
              </a>
              {links.length > 0 && (
                <>
                  <button
                    className="nav-toggle"
                    aria-label={name + " sections"}
                    aria-expanded={drop === name}
                    onClick={() => D(drop === name ? "" : name)}
                  >
                    <ChevronDown />
                  </button>
                  {drop === name && (
                    <div className="subnav">
                      {links.map(([title, id]) => (
                        <a
                          key={id}
                          href={
                            (url.startsWith("/#") ? "/" : url + "/") + "#" + id
                          }
                          onClick={close}
                        >
                          {title}
                        </a>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </nav>
        <Enquire kind="Job" position={position}>
          Apply Now <ArrowUpRight />
        </Enquire>
        <button
          className="menu"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => {
            set(!open);
            D("");
          }}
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
            <Enquire className="btn secondary" kind="Job">
              <MessageCircle /> WhatsApp Recruitment
            </Enquire>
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
export function CareerCategories({ jobs }: { jobs: Job[] }) {
  const groups: Record<string, string[]> = {
    "Technical & Field Service": [
      "helper-service-trainee",
      "technical-engineer",
    ],
    "Office & Administration": ["office-admin-female"],
    "Leadership & Management": ["manager", "team-leader"],
  };
  const [area, set] = useState("All roles");
  return (
    <>
      <h3>Find Your Area of Interest</h3>
      <div className="segments">
        {["All roles", ...Object.keys(groups)].map((name) => (
          <button
            key={name}
            aria-pressed={area === name}
            onClick={() => set(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <Jobs
        jobs={jobs.filter(
          (j) => !groups[area] || groups[area].includes(j.slug),
        )}
      />
    </>
  );
}
export function Jobs({
  jobs,
  compact = false,
}: {
  jobs: Job[];
  compact?: boolean;
}) {
  return (
    <div>
      {!compact && (
        <p>
          {jobs.length} open {jobs.length === 1 ? "role" : "roles"}
        </p>
      )}
      {!jobs.length && (
        <div className="card">
          No current openings. Please check back later.
        </div>
      )}
      {jobs.map((j) => (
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
          <Enquire kind="Job" position={j.title}>
            <MessageCircle />
            Apply via WhatsApp
          </Enquire>
        </article>
      ))}
    </div>
  );
}

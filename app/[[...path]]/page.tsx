import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  MessageCircle,
  Fuel,
  House,
  Smartphone,
  TrendingUp,
  ShieldCheck,
  Check,
} from "lucide-react";
import { rows, site, accepting } from "../../lib/db";
import { active, pay, wa, type Job } from "../../lib/model";
import { Header, Logo, Hero, Jobs, Share, CopyButton } from "../ui";
import { Track, Apply } from "../forms";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ path?: string[] }> };
const intro =
  "Pradeep Enterprises is a home-appliance service business based in Dharmapuri, Tamil Nadu. We work as an authorised service partner for leading national and international brands, delivering dependable customer service and technical support.";
const names: Record<string, string> = {
  home: "Careers in Dharmapuri",
  jobs: "Find your next opportunity.",
  about: "About Pradeep Enterprises",
  track: "Track your application",
  contact: "Contact recruitment",
  privacy: "Candidate privacy",
  benefits: "Benefits that support your growth.",
  apply: "Apply",
};
export async function generateMetadata({ params }: Props) {
  const { path = [] } = await params;
  const title =
    (path[1]
      ? (await rows("jobs")).find((j) => active(j) && j.slug === path[1])?.title
      : names[path[0] || "home"]) + " | Pradeep Enterprises";
  return {
    title,
    description: intro,
    alternates: { canonical: site + "/" + path.join("/") },
    openGraph: { title, description: intro, images: [site + "/0.webp"] },
    robots: { index: !["apply", "track"].includes(path[0]) },
  };
}
function About() {
  return (
    <section className="split">
      <Image
        src="/1.webp"
        width={530}
        height={530}
        alt="Air conditioner filters"
      />
      <div>
        <h2>{names.about}</h2>
        <p>{intro}</p>
        {[
          "Air Conditioner Service",
          "Refrigerator Service",
          "Washing Machine Service",
          "Home Appliance Repair",
          "Customer Support",
          "Field Service Management",
        ].map((s, i) => (
          <details key={s}>
            <summary>
              0{i + 1}　{s}
            </summary>
            {
              [
                "Air conditioner inspection, troubleshooting and servicing within training and authorisation.",
                "Refrigerator inspection, troubleshooting and repair support.",
                "Washing machine inspection, maintenance and technical support.",
                "Technical diagnosis and repair of supported home appliances.",
                "Customer communication, service coordination and follow-up.",
                "Job allocation, field coordination, service quality monitoring and reporting.",
              ][i]
            }
          </details>
        ))}
      </div>
    </section>
  );
}
function Benefits() {
  return (
    <section>
      <div className="mint card">
        <TrendingUp />
        <h2>
          Earn up to <strong>₹15,000</strong> extra per month.
        </h2>
        All listed positions are eligible for additional performance-based
        incentives. The actual amount depends on attendance, work activity,
        performance against company expectations and the applicable incentive
        policy.
      </div>
      <h2>{names.benefits}</h2>
      <div className="gridCards">
        {[Fuel, House, Smartphone, TrendingUp, ShieldCheck].map((Icon, i) => (
          <div className="card" key={i}>
            <Icon />
            <h3>
              {
                [
                  "Free petrol allowance",
                  "Free staff accommodation",
                  "Monthly mobile expense",
                  "Performance incentives",
                  "Provident Fund (PF)",
                ][i]
              }
            </h3>
            {
              [
                "Petrol allowance provided at no cost for eligible work-related travel, as per company policy.",
                "Home quarters offered free of cost after completing one year of service, subject to company policy and availability.",
                "Monthly mobile expense support provided free of cost for eligible staff, as per company policy.",
                "Opportunity to earn up to ₹15,000 per month in additional incentives based on attendance, work activity and performance.",
                "PF coverage for eligible employees in accordance with applicable EPF rules.",
              ][i]
            }
          </div>
        ))}
      </div>
      <h2>Building your financial future.</h2>
      <details>
        <summary>How much is deducted?</summary>The employee contribution
        deducted from salary is generally 12% of applicable PF wages, subject to
        statutory rules and wage limits. It may differ from the full gross
        salary. Employer contributions are provided as required by law.
        Allocation between EPF and EPS depends on eligibility and current EPFO
        rules.
      </details>
      <details>
        <summary>How can I track retirement savings?</summary>Eligible enrolled
        employees receive a PF account and UAN. View balances and contributions
        through the{" "}
        <a href="https://www.epfindia.gov.in/">
          EPFO member portal and passbook
        </a>
        . Eligible savings can earn interest under EPFO rules.
      </details>
      <details>
        <summary>What happens when I change jobs?</summary>PF accounts are
        portable subject to EPFO procedures. EPS pension benefits may apply to
        eligible members under scheme rules.
      </details>
      <p>
        PF enrolment and benefits are subject to establishment coverage,
        employee eligibility and applicable law. The exact deduction and
        employer contribution will be explained at joining.
      </p>
    </section>
  );
}
function Culture() {
  return (
    <section className="split">
      <div>
        <h2>Professional work culture.</h2>
        {[
          "Be punctual and maintain regular attendance.",
          "Treat customers, colleagues and company property with respect.",
          "Follow safety procedures and management instructions.",
          "Maintain honesty, discipline and professional conduct.",
          "Complete assigned duties and provide accurate work updates.",
        ].map((s) => (
          <p key={s}>
            <Check /> {s}
          </p>
        ))}
      </div>
      <Image
        src="/2.webp"
        width={490}
        height={490}
        alt="Appliance repair tools"
      />
    </section>
  );
}
const salary =
  "Salary figures are the stated monthly amounts. Any applicable statutory deductions or other terms will be explained during recruitment.";
function Detail({ j, jobs }: { j: Job; jobs: Job[] }) {
  return (
    <>
      <Link href="/">Home</Link> / <Link href="/jobs">Careers</Link> / {j.title}
      <section className="split detail">
        <div>
          <h1>{j.title}</h1>
          {j.description}
          <h3>Responsibilities</h3>
          {j.responsibilities.split("\n").map((s, i) => (
            <p key={i}>
              <Check /> {s}
            </p>
          ))}
          {j.skills && <p>Skills · {j.skills}</p>}
          {j.training && <p>Training · {j.training}</p>}
          <Link href="/benefits">Employee benefits and PF</Link>
          <p>{salary}</p>
          <Share /> <CopyButton />
        </div>
        <aside className="card stack">
          <h3>
            <strong>{pay(j)}</strong>
          </h3>
          {j.location}
          <div>Experience · {j.experience}</div>
          {j.deadline && "Apply by " + j.deadline}
          {j.incentive && (
            <small>
              Eligible for performance incentives up to ₹15,000 per month,
              subject to results and policy.
            </small>
          )}
          <Link className="btn apply" href={"/apply/" + j.slug}>
            Apply Now
          </Link>
          <a href={wa(j.title)}>WhatsApp enquiry</a>
          <a href="tel:+919384424222">Call +91 93844 24222</a>
        </aside>
      </section>
      <h2>Other open positions</h2>
      <Jobs compact jobs={jobs.filter((x) => x.id !== j.id)} />
      {(j.published || j.created) && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "JobPosting",
              title: j.title,
              description: j.responsibilities,
              datePosted: j.published || j.created,
              hiringOrganization: {
                "@type": "Organization",
                name: "Pradeep Enterprises",
              },
              jobLocation: {
                "@type": "Place",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: j.location,
                  addressCountry: "IN",
                },
              },
            }).replaceAll("<", "\\u003c"),
          }}
        />
      )}
    </>
  );
}
export default async function Page({ params }: Props) {
  const { path = [] } = await params,
    [p = "home", slug] = path;
  if (
    !Object.hasOwn(names, p) ||
    path.length > 2 ||
    (slug && !["jobs", "apply"].includes(p))
  )
    notFound();
  const jobs =
      ["jobs", "apply", "home"].includes(p) && (await accepting())
        ? (await rows("jobs")).filter(active)
        : [],
    j = jobs.find((j) => j.slug === slug);
  if ((slug || p === "apply") && !j) notFound();
  return (
    <>
      <Header path={"/" + path.join("/")} />
      <main>
        {p === "home" && (
          <>
            <Hero />
            <div className="partners">
              <div className="wrap">
                <h3>Authorised Service Partners</h3>
                <div className="brands">
                  {[
                    "IFB",
                    "HAVELLS",
                    "VOLTAS",
                    "ONIDA",
                    "Elista",
                    "HITACHI",
                  ].map((b) => (
                    <b key={b}>{b}</b>
                  ))}
                </div>
                <small>
                  Brand authorisations and service coverage may vary by product
                  category and territory.
                </small>
              </div>
            </div>
          </>
        )}
        <div
          className={
            "wrap content " +
            (["track", "apply", "privacy"].includes(p) ? "narrow" : "")
          }
        >
          {p === "home" && <About />}
          {!j && ["home", "jobs"].includes(p) && (
            <section>
              <h2>{names.jobs}</h2>
              <Jobs jobs={jobs} />
              <p>{salary}</p>
            </section>
          )}
          {j &&
            (p === "apply" ? (
              <>
                <h1>Apply for {j.title}</h1>
                <Apply job={j} />
              </>
            ) : (
              <Detail j={j} jobs={jobs} />
            ))}
          {p === "about" && <About />}
          {["home", "benefits"].includes(p) && <Benefits />}
          {["about", "home"].includes(p) && <Culture />}
          {["track", "contact", "privacy"].includes(p) && <h1>{names[p]}</h1>}
          {p === "track" && <Track />}
          {p === "privacy" && (
            <p>
              Pradeep Enterprises uses your contact details, professional
              information and optional résumé to assess your application,
              contact you, arrange interviews and provide status updates.
              Authorised recruiters can review and download these details. Keep
              your reference private. Do not submit identity documents, bank
              details, Aadhaar or PAN. For questions, corrections, withdrawal or
              deletion requests,{" "}
              <Link href="/contact">contact recruitment</Link>.
            </p>
          )}
          {p === "contact" && (
            <>
              Dharmapuri, Tamil Nadu, India
              <section className="gridCards">
                {["Primary", "Recruitment", "Additional"].map((s, i) => {
                  const n = "9384424" + String(i + 1).repeat(3);
                  return (
                    <div className="card stack" key={n}>
                      <h3>{s}</h3>
                      <a href={"tel:+91" + n}>Call +91 93844 {n.slice(5)}</a>
                      <a href={wa("", "91" + n)}>WhatsApp</a>
                      <CopyButton value={"+91" + n} label="Copy number" />
                    </div>
                  );
                })}
              </section>
              <a download href="/recruitment.png">
                <Image
                  src="/recruitment.png"
                  alt="Recruitment WhatsApp QR"
                  width={220}
                  height={220}
                />
                Download WhatsApp QR code
              </a>
            </>
          )}
        </div>
      </main>
      <a className="float" href={wa()} aria-label="WhatsApp Recruitment">
        <MessageCircle />
      </a>
      <footer>
        <div className="wrap stack">
          <Logo />
          Home appliance service and technical support in Dharmapuri, Tamil
          Nadu.
          <div className="row">
            <Link href="/about">About Us</Link>
            <Link href="/jobs">Current openings</Link>
            <Link href="/benefits">Employee benefits</Link>
            <Link href="/track">Track application</Link>
            <a href="tel:+919384424222">Recruitment +91 93844 24222</a>
            <a href={wa()}>WhatsApp</a>
            <Link href="/privacy">Privacy</Link>
            <Link href="/admin/login">Recruiter login</Link>
          </div>
          Growing together through service, teamwork and opportunity.
          <small>
            © {new Date().getFullYear()} Pradeep Enterprises. All rights
            reserved.
          </small>
        </div>
      </footer>
    </>
  );
}

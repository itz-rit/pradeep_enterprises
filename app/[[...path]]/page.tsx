import QRCode from "qrcode";
import { Enquire, Enquiry } from "../enquiry";
import { FAQ } from "../faq";
import {
  Overview,
  Principles,
  Services,
  Process,
  Why,
  CareerEnd,
} from "../sections";
import {
  benefits,
  contacts,
  incentive,
  numberFor,
  origin as site,
  pages,
  privacy,
  whatsapp,
} from "../../lib/company";
import { CareerCategories } from "../ui";
import { notFound } from "next/navigation";
import { Businesses } from "../businesses";
import businesses from "../../lib/businesses.json";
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
import vacancies from "../../lib/jobs.json";

import { active, pay, type Job } from "../../lib/model";
import { Header, Logo, Hero, Jobs, Share, CopyButton } from "../ui";

export const dynamicParams = false;
export function generateStaticParams() {
  return [
    { path: [] },
    ...pages.map((p) => ({
      path: [p],
    })),
    ...vacancies.filter(active).map((j) => ({ path: ["jobs", j.slug] })),
  ];
}
type Props = { params: Promise<{ path?: string[] }> };
const intro =
  "Pradeep Enterprises is a home-appliance service business based in Dharmapuri, Tamil Nadu. We work as an authorised service partner for leading national and international brands, delivering dependable customer service and technical support.";
const names: Record<string, string> = {
  home: "Careers in Dharmapuri",
  jobs: "Find your next opportunity.",
  about: "About Pradeep Enterprises",

  services: "Expert care for your home appliances.",
  faq: "How can we help you?",
  contact: "Contact Pradeep Enterprises",
  privacy: "Candidate privacy",
  benefits: "Benefits that support your growth.",
};
export async function generateMetadata({ params }: Props) {
  const { path = [] } = await params;
  const title =
    (path[1]
      ? vacancies.find((j) => active(j) && j.slug === path[1])?.title
      : names[path[0] || "home"]) + " | Pradeep Enterprises";
  const description = path[1]
    ? vacancies.find((j) => j.slug === path[1])?.responsibilities.split("\n")[0]
    : (
        {
          faq: "Answers about appliance care, recruitment, incentives, benefits and contact details.",
          services:
            "Explore air conditioner, refrigerator and washing machine service in Dharmapuri and enquire on WhatsApp.",
          jobs: "Explore current vacancies, monthly pay and training opportunities in Dharmapuri.",
          privacy: privacy,
          contact:
            "Call or message Pradeep Enterprises in Dharmapuri for service and recruitment.",
          benefits:
            "Explore employee benefits, performance incentives and PF eligibility.",
        } as Record<string, string>
      )[path[0]] || intro;
  return {
    title,
    description,
    alternates: {
      canonical: site + "/" + (path.length ? path.join("/") + "/" : ""),
    },
    openGraph: {
      title,
      description,
      images: site ? [site + "/0.webp"] : [],
    },
  };
}
function About({ full = false }) {
  return (
    <section className="split">
      <Image
        src="/1.webp"
        width={530}
        height={530}
        alt="Air conditioner filters"
      />
      <div>
        <h2>{full ? "Service areas" : names.about}</h2>
        {!full && (
          <>
            <p>{intro}</p>
            <Link href="/about">Company overview</Link>
          </>
        )}
        {full && (
          <>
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
          </>
        )}
      </div>
    </section>
  );
}
function Benefits({ standalone = false }) {
  return (
    <section>
      <div id="incentives" className="mint card">
        <TrendingUp />
        <h2>
          Earn up to <strong>{incentive}</strong> extra per month.
        </h2>
        All listed positions are eligible for additional performance-based
        incentives. The actual amount depends on attendance, work activity,
        performance against company expectations and the applicable incentive
        policy.
      </div>
      {standalone ? (
        <h1 id="benefits">{names.benefits}</h1>
      ) : (
        <h2 id="benefits">{names.benefits}</h2>
      )}
      <div className="gridCards benefit-grid">
        {[Fuel, House, Smartphone, TrendingUp, ShieldCheck].map((Icon, i) => (
          <div className="card" key={i}>
            <Icon />
            <h3>{benefits[i][0]}</h3>
            {benefits[i][1]}
          </div>
        ))}
      </div>
      <h2 id="pf">Building your financial future.</h2>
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
    <section id="culture" className="split">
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
              Eligible for performance incentives up to {incentive} per month,
              subject to results and policy.
            </small>
          )}
          <Enquire className="btn apply" kind="Job" position={j.title}>
            Apply via WhatsApp
          </Enquire>

          <a href={"tel:+" + numberFor(contacts.Recruitment)}>
            Call +91 {contacts.Recruitment}
          </a>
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
  if (!Object.hasOwn(names, p) || path.length > 2 || (slug && p !== "jobs"))
    notFound();
  const jobs = vacancies.filter(active),
    j = jobs.find((j) => j.slug === slug);
  if (slug && !j) notFound();
  return (
    <>
      <Header path={"/" + path.join("/")} position={j?.title} />
      <main>
        {p === "home" && (
          <>
            <Hero />
            <Partners />
          </>
        )}
        <div className={"wrap content " + (p === "privacy" ? "narrow" : "")}>
          {p === "home" && (
            <>
              <About />
              <Principles preview />
              <Services preview />
              <Businesses />
              <Why preview />
            </>
          )}
          {p === "about" && (
            <>
              <Overview />
              <About full />
              <Principles />
            </>
          )}
          {p === "services" && (
            <>
              <Services />
              <Process />
              <Partners />
              <FAQ jobs={jobs} mode="service" />
            </>
          )}
          {!j && ["home", "jobs"].includes(p) && (
            <section id="openings">
              {p === "jobs" ? (
                <>
                  <h1>{names.jobs}</h1>
                  <CareerCategories jobs={jobs} />
                </>
              ) : (
                <>
                  <h2>{names.jobs}</h2>
                  <Jobs jobs={jobs} />
                </>
              )}
              <p>{salary}</p>
            </section>
          )}
          {p === "jobs" && !j && (
            <>
              <Why />
              <CareerEnd jobs={jobs} />
            </>
          )}
          {j && <Detail j={j} jobs={jobs} />}
          {["home", "benefits"].includes(p) && (
            <Benefits standalone={p === "benefits"} />
          )}
          {["about", "home"].includes(p) && <Culture />}
          {["faq", "home"].includes(p) && (
            <FAQ jobs={jobs} mode={p === "home" ? "home" : "all"} />
          )}
          {p === "contact" && <h1>{names.contact}</h1>}
          {p === "privacy" && (
            <>
              <h1>{names.privacy}</h1>
              <p>{privacy}</p>
              <p>
                Continue to WhatsApp opens a draft in WhatsApp or WhatsApp Web.
                You decide whether to send it. Copy Message places a copy on
                your device’s clipboard. Clear Form removes your entries from
                this page.
              </p>
              <p>
                Do not share Aadhaar, bank details, passwords or identity
                documents. For questions,{" "}
                <Link href="/contact">contact us</Link>.
              </p>
            </>
          )}
          <Enquiry
            inline={["home", "contact", "services"].includes(p)}
            initial={{
              kind:
                p === "services"
                  ? "Service"
                  : p === "contact"
                    ? "General"
                    : "Job",
              position: j?.title,
            }}
          />
          {["home", "contact"].includes(p) && <Contact />}
        </div>
      </main>
      <Enquire
        className="float"
        kind={
          p === "services"
            ? "Service"
            : p === "jobs" || p === "home"
              ? "Job"
              : "General"
        }
        position={j?.title}
      >
        <MessageCircle />
        <span className="sr-only">WhatsApp enquiry</span>
      </Enquire>
      <footer>
        <div className="wrap business-footer">
          <div className="stack">
            <Logo full />
            Home appliance service and technical support in Dharmapuri, Tamil
            Nadu.
            <div className="row">
              <Link href="/services">Services</Link>
              <Link href="/faq">FAQ</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/about">About Us</Link>
              <Link href="/jobs">Current openings</Link>
              <Link href="/benefits">Employee benefits</Link>

              <a href={"tel:+" + numberFor(contacts.Recruitment)}>
                Recruitment +91 {contacts.Recruitment}
              </a>
              <a href={recruitmentLink}>WhatsApp</a>
              <Link href="/privacy">Privacy</Link>
            </div>
            Growing together through service, teamwork and opportunity.
            <small>
              © {new Date().getFullYear()} Pradeep Enterprises. All rights
              reserved.
            </small>
          </div>
          <div className="business-links">
            <h3>Our Businesses</h3>
            {businesses.map((b) => (
              <a key={b.id} href={"/#business-" + b.id}>
                {b.name}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}

function Partners() {
  return (
    <div className="partners">
      <div className="wrap">
        <h3>Authorised Service Partners</h3>
        <div className="brands">
          <Image src="/brands/ifb.png" alt="IFB" width={390} height={130} />
          <Image
            src="/brands/havells.png"
            alt="Havells"
            width={500}
            height={86}
          />
          <Image
            src="/brands/voltas.png"
            alt="Voltas"
            width={500}
            height={164}
          />
          <b>ONIDA</b>
          <Image
            src="/brands/elista.png"
            alt="Elista"
            width={152}
            height={68}
          />
          <Image
            src="/brands/hitachi.png"
            alt="Hitachi"
            width={345}
            height={60}
          />
        </div>
        <small>
          Brand authorisations and service coverage may vary by product category
          and territory.
        </small>
      </div>
    </div>
  );
}
const recruitmentLink = whatsapp(
  numberFor(contacts.Recruitment),
  "Hello Pradeep Enterprises, I am interested in the job opportunities.",
);
async function Contact() {
  const qr = await QRCode.toDataURL(recruitmentLink, { width: 512 });
  return (
    <section>
      <h2>Contact information</h2>
      <p>Dharmapuri, Tamil Nadu, India</p>
      <div className="contact-grid">
        {Object.entries(contacts).map(([role, n]) => (
          <div className="card stack" key={role}>
            <h3>{role}</h3>
            <a href={"tel:+" + numberFor(n)}>Call +91 {n}</a>
            <a
              href={
                role === "Recruitment"
                  ? recruitmentLink
                  : whatsapp(
                      numberFor(n),
                      "Hello Pradeep Enterprises, I have an enquiry.",
                    )
              }
            >
              WhatsApp
            </a>
            <CopyButton value={"+" + numberFor(n)} label="Copy number" />
          </div>
        ))}
        <a className="card qr" download="recruitment.png" href={qr}>
          <Image
            src={qr}
            alt="Recruitment WhatsApp QR"
            width={148}
            height={148}
          />
          Download WhatsApp QR code
        </a>
      </div>
    </section>
  );
}

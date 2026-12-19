import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Target,
  ShieldCheck,
  HeartHandshake,
  BriefcaseBusiness,
  BadgeCheck,
  Network,
  GraduationCap,
  Shield,
  ClipboardCheck,
  ArrowUpRight,
  Check,
  MapPin,
  Building,
  House,
  Smartphone,
  TrendingUp,
  Fuel,
  IndianRupee,
  Wrench,
  Sprout,
  Layers,
} from "lucide-react";
import { values, vision, overview, reasons, appliances } from "../lib/company";
import businesses from "../lib/businesses.json";
import services from "../lib/services.json";
import { pay, type Job } from "../lib/model";
import { Enquire } from "./enquiry";

export function Overview() {
  return (
    <section id="overview" className="duo">
      <div>
        <div className="eyebrow">
          <b /> Company overview
        </div>
        <h1>About Pradeep Enterprises</h1>
        <h3>
          Delivering dependable service.
          <br />
          Creating meaningful opportunities.
        </h3>
        {overview.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
      <div className="card mint profile">
        <Image
          src="/businesses/appliances.webp"
          alt="Home appliances"
          width={960}
          height={540}
          priority
        />
        <h3>
          <Building /> Pradeep Enterprises
        </h3>
        <p>
          <MapPin /> Dharmapuri, Tamil Nadu, India
        </p>
        <b>Primary industry</b>
        <p>Home Appliance Service and Technical Support</p>
        <b>Business activities</b>
        <p>
          Appliance servicing, technical assistance, customer support, field
          engineering and service management.
        </p>
        <b>Service partner brands</b>
        <p>{businesses[0].brands}</p>
        <Link href="/#businesses" className="btn">
          Explore Our Businesses <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

export function Principles({ preview = false }) {
  return (
    <>
      <section id="vision">
        <div className="eyebrow">
          <b />
          Proposed for management review
        </div>
        <h2>Our Vision &amp; Mission</h2>
        {!preview && (
          <p>
            The principles that guide our work, our service and our approach to
            the future.
          </p>
        )}
        <div className="duo">
          {[Eye, Target].map((Icon, i) => (
            <div key={i} className={"card principle " + (i ? "mint" : "")}>
              <Icon />
              <h3>{i ? "Our Mission" : "Our Vision"}</h3>
              {preview
                ? [
                    "Dependable appliance care and opportunities to build practical skills.",
                    "Responsible service, clear communication and continuous learning.",
                  ][i]
                : vision[i]}
            </div>
          ))}
        </div>
      </section>
      <section id="values">
        <h2>The values that guide us.</h2>
        <p>
          Our approach to customer service, teamwork and professional
          responsibility.
        </p>
        <small>Proposed values for management review</small>
        <div className="values">
          {[
            ShieldCheck,
            HeartHandshake,
            BriefcaseBusiness,
            BadgeCheck,
            Network,
            GraduationCap,
            Shield,
            ClipboardCheck,
          ].map((Icon, i) => (
            <div className="card" key={i}>
              <Icon />
              <h3>{values[i][0]}</h3>
              {!preview && values[i][1]}
            </div>
          ))}
        </div>
        {preview && (
          <Link href="/about/#vision">
            Read our proposed vision and values <ArrowUpRight />
          </Link>
        )}
      </section>
    </>
  );
}

export function Services({ preview = false }) {
  return (
    <section>
      {preview ? (
        <h2>Our Services</h2>
      ) : (
        <div className="duo card mint service-hero">
          <div>
            <div className="eyebrow">
              <b />
              Our services
            </div>
            <h1>Expert care for your home appliances.</h1>
            <p>
              Pradeep Enterprises provides home-appliance servicing, technical
              assistance and customer support in Dharmapuri, Tamil Nadu.
            </p>
            <Enquire kind="Service">
              Request service <ArrowUpRight />
            </Enquire>
          </div>
          <Image
            src="/0.webp"
            width={480}
            height={480}
            priority
            alt="Air conditioner, refrigerator and washing machine"
          />
        </div>
      )}
      <div className="services">
        {services.map((s, i) => (
          <div
            className="card service"
            key={s.id}
            id={preview ? undefined : s.id}
          >
            <div className="service-image">
              <Image src={s.image} width={960} height={540} alt={s.title} />
            </div>
            {preview ? (
              <Link href={"/services/#" + s.id}>
                {s.title} <ArrowUpRight />
              </Link>
            ) : (
              <>
                <h3>{s.title}</h3>
                <ul>
                  {s.items.map((item) => (
                    <li key={item}>
                      <Check /> {item}
                    </li>
                  ))}
                </ul>
                {s.concerns.length > 0 && (
                  <details>
                    <summary>Common concerns</summary>
                    <ul>
                      {s.concerns.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </details>
                )}
                <Enquire kind="Service" appliance={appliances[i]}>
                  Enquire About {i === 0 ? "AC Service" : s.title}
                </Enquire>
              </>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  return (
    <>
      <section>
        <h2>How Service Works</h2>
        <p>
          A general guide to a service enquiry. Confirm availability for your
          appliance and location with the team.
        </p>
        <ol className="journey">
          {[
            "Contact Our Team",
            "Share Appliance Details",
            "Confirm Service Availability",
            "Appliance Inspection",
            "Repair or Service Assistance",
            "Service Completion",
          ].map((s, i) => (
            <li key={s}>
              <strong>0{i + 1}</strong>
              {s}
            </li>
          ))}
        </ol>
      </section>
      <section className="card mint">
        <h2>Appliance Care Tips</h2>
        <p>
          Follow the care instructions for your model. Leave internal repairs,
          electrical work and refrigerant handling to qualified technicians.
        </p>
        {[
          "Keep airflow clear and follow the manual’s filter care schedule.",
          "Keep food packages clear of interior air vents and check that the door closes fully.",
          "Wipe moisture and debris from the door seal after a wash.",
          "Check the care label or manual before choosing any cleaning product.",
        ].map((s, i) => (
          <p key={s}>
            <b>{appliances[i]}</b> · {s}
          </p>
        ))}
      </section>
    </>
  );
}

export function Why({ preview = false }) {
  return (
    <section id="why" className={preview ? "card mint" : ""}>
      <div className="eyebrow">
        <b />
        Why join us
      </div>
      <h2>
        More than a job.
        <br />
        <em>An opportunity to grow.</em>
      </h2>
      <p>
        Explore career opportunities with Pradeep Enterprises across technical
        services, customer support and business operations.
      </p>
      {preview ? (
        <Link className="btn" href="/jobs/#why">
          Discover Why Join Us <ArrowUpRight />
        </Link>
      ) : (
        <div className="reasons">
          {[
            IndianRupee,
            TrendingUp,
            Wrench,
            Sprout,
            Fuel,
            House,
            Smartphone,
            ShieldCheck,
            BriefcaseBusiness,
            Layers,
          ].map((Icon, i) => (
            <div key={i} className="card">
              <Icon />
              <h3>{reasons[i][0]}</h3>
              {reasons[i][1]}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
export function CareerEnd({ jobs }: { jobs: Job[] }) {
  const trainee = jobs.find((j) => j.slug === "helper-service-trainee");
  return (
    <>
      {trainee && (
        <section id="trainee" className="duo card mint">
          <Image
            src="/businesses/repair.webp"
            alt="Tools used in appliance service"
            width={960}
            height={540}
          />
          <div>
            <div className="eyebrow">
              <b />
              Start Your Career
            </div>
            <h2>{trainee.title}</h2>
            <strong>{pay(trainee)}</strong>
            <p>
              {trainee.experience} · Training {trainee.training.toLowerCase()}
            </p>
            <p>
              Learn air conditioner, refrigerator and washing machine servicing,
              tool handling, workplace safety and technical assistance.
            </p>
            <Link className="btn" href={"/jobs/" + trainee.slug}>
              Explore Trainee Opportunity
            </Link>
          </div>
        </section>
      )}
      <section>
        <h2>Career Opportunities</h2>
        <div className="segments">
          {jobs.map((j) => (
            <Link className="btn secondary" key={j.id} href={"/jobs/" + j.slug}>
              {j.title}
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      </section>
      <section className="card mint">
        <h2>Ready to take the next step?</h2>
        <div className="row">
          <a href="#openings" className="btn secondary">
            Explore Current Openings
          </a>
          <Enquire kind="Job">Enquire on WhatsApp</Enquire>
        </div>
      </section>
    </>
  );
}

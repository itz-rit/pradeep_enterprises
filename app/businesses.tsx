"use client";
import Image from "next/image";
import {
  ArrowRight,
  Coffee,
  Landmark,
  MessageCircle,
  Monitor,
  ToolCase,
  UtensilsCrossed,
  Wrench,
  X,
} from "lucide-react";
import { useRef } from "react";
import { motion, MotionConfig } from "framer-motion";
import businesses from "../lib/businesses.json";

const icons = {
  appliances: Wrench,
  dining: UtensilsCrossed,
  cafe: Coffee,
  repair: ToolCase,
  finance: Landmark,
  digital: Monitor,
};
function Division({
  business: b,
  index,
}: {
  business: (typeof businesses)[number];
  index: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const Icon = icons[b.id as keyof typeof icons];
  const message =
    "Hello Pradeep Enterprises, I am interested in learning about career opportunities at " +
    b.name +
    ". Please share the available job details and recruitment process.";
  const picture = (
    <div className="business-photo">
      <Image
        src={"/businesses/" + b.id + ".webp"}
        alt={b.alt}
        width={960}
        height={540}
      />
    </div>
  );
  const badge = (
    <span className="business-badge">
      <Icon />
      {b.category}
    </span>
  );
  return (
    <div id={"business-" + b.id} className="business-entry" tabIndex={-1}>
      <motion.div
        initial={{ y: 12 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.35, delay: (index % 3) * 0.075 }}
        className="business-reveal"
      >
        <div className="card business-card">
          {picture}
          <div className="business-body">
            {badge}
            <h3>{b.name}</h3>
            <p>{b.description}</p>
            <button
              className="secondary"
              aria-haspopup="dialog"
              aria-label={"Explore Business — " + b.name}
              onClick={() => dialog.current?.showModal()}
            >
              Explore Business <ArrowRight />
            </button>
          </div>
        </div>
      </motion.div>
      <dialog
        className="business-modal"
        ref={dialog}
        aria-labelledby={b.id + "-title"}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="business-inner">
          <button
            className="secondary business-close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {picture}
          <div className="business-body">
            {badge}
            <h3 id={b.id + "-title"}>{b.name}</h3>
            <p>{b.description}</p>
            <h4>{b.brands ? "Services" : "Business areas"}</h4>
            <ul>
              {b.activities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            {b.brands && (
              <p>
                <b>Associated brands</b> · {b.brands}
              </p>
            )}
            <a
              className="btn"
              href={
                "https://wa.me/919384424222?text=" + encodeURIComponent(message)
              }
            >
              <MessageCircle />
              Career enquiry
            </a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
export function Businesses() {
  return (
    <section id="businesses" aria-labelledby="business-title">
      <div className="eyebrow">
        <b />
        Our Business Divisions
      </div>
      <h2 id="business-title">One Enterprise. Multiple Opportunities.</h2>
      <p>
        Explore our diverse business divisions across home appliance services,
        hospitality, finance and digital solutions. Discover different working
        environments and career opportunities within our businesses.
      </p>
      <MotionConfig reducedMotion="user">
        <div className="business-grid">
          {businesses.map((business, index) => (
            <Division key={business.id} business={business} index={index} />
          ))}
        </div>
      </MotionConfig>
    </section>
  );
}

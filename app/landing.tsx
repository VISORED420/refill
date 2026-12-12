"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowDown, ArrowUpRight, Box, Check, Menu, Recycle, ShieldCheck, Volume2, VolumeX, Wallet, X } from "lucide-react";
import { Component, useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { startAmbience } from "./ambience";
import { features, products, type StockResponse } from "./catalog";

const BottleScene = dynamic(() => import("./bottle-scene"), { ssr: false });
const nav = [{ label: "The collection", id: "collection" }, { label: "Why RE:FILL", id: "why" }, { label: "Contact", id: "contact" }];

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function Hero({ durabilityRating }: { durabilityRating?: string }) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const reduced = useReducedMotion() ?? false;
  const [sceneReady, setSceneReady] = useState(false);
  const ready = useCallback(() => setSceneReady(true), []);
  const failed = useCallback(() => setSceneReady(false), []);
  const [active, setActive] = useState<number | null>(null);
  const lastStage = useRef(-1);
  const [sound, setSound] = useState(false);
  const [soundBusy, setSoundBusy] = useState(false);
  const [soundError, setSoundError] = useState(false);
  const [menu, setMenu] = useState(false);
  const stopAudio = useRef<(() => void) | null>(null);
  useEffect(() => () => stopAudio.current?.(), []);
  const marker = active === null ? null : features[active];

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < .13 ? -1 : Math.min(3, Math.floor((value - .13) / .215));
    if (next !== lastStage.current) {
      lastStage.current = next;
      setActive(next < 0 ? null : next);
    }
  });

  async function toggleSound() {
    if (stopAudio.current) {
      stopAudio.current();
      stopAudio.current = null;
      setSound(false);
      return;
    }
    setSoundBusy(true);
    setSoundError(false);
    try {
      stopAudio.current = await startAmbience();
      setSound(true);
    } catch {
      setSoundError(true);
    } finally {
      setSoundBusy(false);
    }
  }

  return <section ref={section} id="top" className="hero-track" aria-label="RE:FILL bottle introduction">
    <span id="bottle-details" className="feature-anchor" aria-hidden="true" />
    <div className="hero">
      <div className="hero-terrain" />
      <div className="hero-shade" />
      <div className="hero-orbit" aria-hidden="true"><span /><span /><span /></div>
      <div className={"hero-fallback" + (sceneReady ? " is-hidden" : "")} aria-hidden="true" />
      <div className="hero-canvas" aria-hidden="true">
        <SceneBoundary onFailure={failed}><BottleScene progress={scrollYProgress} reduced={reduced} onReady={ready} /></SceneBoundary>
      </div>
      <div className="hero-interface shell">
        <header className="hero-header">
          <div>
            <a href="#top" className="wordmark" aria-label="RE:FILL home">refill<sup aria-hidden="true">✳</sup></a>
            <div className="hero-copyright code">
              <p>// Reusable. Reliable. Refill.</p>
              <p>RE:FILL /<br />All Rights Reserved.</p>
            </div>
          </div>
          <button type="button" className="menu-button" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-controls="main-navigation" aria-label={menu ? "Close menu" : "Open menu"}>{menu ? <X /> : <Menu />}</button>
          <nav id="main-navigation" aria-label="Main navigation" className={menu ? "hero-nav is-open" : "hero-nav"}>
            {nav.map(({ label, id }) => <a key={id} href={"#" + id} onClick={() => setMenu(false)}>{label}</a>)}
            <a className="nav-action" href="#collection" onClick={() => setMenu(false)}>Explore <ArrowUpRight size={14} /></a>
          </nav>
        </header>

        <div className="hero-copy">
          <div className="hero-kicker code"><span /> DAILY SERIES / 01</div>
          <AnimatePresence initial={false} mode="wait">
            <motion.div key={marker?.number ?? "intro"} initial={{ opacity: 0, y: reduced ? 0 : 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -7 }} transition={{ duration: .21 }}>
              {marker ? <div className="feature-copy" aria-live="polite">
                <p className="code">PRODUCT DETAIL / {marker.number}</p>
                <h2>{marker.title}</h2>
                <p>{marker.position === "base" && durabilityRating ? durabilityRating + ". " : ""}{marker.description}</p>
              </div> : <div className="hero-intro">
                <h1>Built to<br />go again<span>.</span></h1>
                <p>Everyday carry.<br />Made for a life in motion.</p>
              </div>}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hero-markers" aria-label="Bottle details">
          {features.map(({ number, title, position }, index) => (
            <button className={"scan-marker scan-" + position} key={number} type="button" aria-label={title} aria-pressed={active === index} onClick={() => setActive(active === index ? null : index)}>
              <span className="scan-line" /><span className="scan-num code">{number}</span>
            </button>
          ))}
        </div>

        <div className="hero-bottom">
          <div className="hero-controls code">
            <a className="scroll-cue" href="#bottle-details"><ArrowDown size={15} /> Scroll down to discover.</a>
            <button type="button" onClick={toggleSound} disabled={soundBusy} aria-pressed={sound}>
              {sound ? <Volume2 size={15} /> : <VolumeX size={15} />} Sound: {sound ? "On" : "Off"}
            </button>
            {soundError && <span role="status">Audio is unavailable.</span>}
          </div>
          <div className="hero-index code">
            <span>{marker ? "0" + ((active ?? 0) + 2) : "01"} / 05</span>
            <span className="hero-meter" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <i key={index} className={index === (active === null ? 0 : active + 1) ? "is-current" : ""} />)}</span>
            <span className="hero-model">THE DAILY BOTTLE / 750 ML</span>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function Collection() {
  const [filter, setFilter] = useState("All");
  const [stock, setStock] = useState<StockResponse | null>(null);
  const [stockError, setStockError] = useState(false);
  useEffect(() => {
    let active = true;
    let pending = false;
    const controller = new AbortController();
    async function refresh() {
      if (pending) return;
      pending = true;
      try {
        const result = await fetch("/api/stock", { cache: "no-store", signal: controller.signal });
        if (!result.ok) throw new Error("Stock unavailable");
        const next = await result.json() as StockResponse;
        if (active) { setStock(next); setStockError(false); }
      } catch {
        if (active) { setStockError(true); setStock(null); }
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return <section className="collection section-pad" id="collection">
    <div className="shell">
      <div className="section-kicker code"><span /> THE COLLECTION</div>
      <div className="section-heading collection-heading">
        <div><h2>Made for<br />the repeat<span>.</span></h2><p>Bottles and lunchboxes you’ll reach for every day.</p></div>
        <div className="filters code" role="group" aria-label="Filter the collection">
          {["All", "Bottles", "Lunchboxes"].map((option) => <button key={option} type="button" aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}
        </div>
      </div>
      <motion.div className="product-grid" layout>
        {products.filter(({ category }) => filter === "All" || category === filter).map((product) => {
          const quantity = stock?.quantities[product.sku];
          const state = quantity === undefined ? (stockError || stock ? "Stock unavailable" : "Checking stock") : quantity === 0 ? "Out of stock" : quantity <= 5 ? "Low stock" : "In stock";
          return <motion.article key={product.sku} className="product" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }}>
            <div className="product-photo">
              {/* The supplied concept images are already cropped and optimized. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.image} alt={product.color + " " + product.name.toLowerCase()} width={724} height={542} loading="lazy" />
              <span className="product-size code">{product.spec}</span>
            </div>
            <div className="product-details">
              <div><h3>{product.name}</h3><p><i style={{ backgroundColor: product.swatch }} /> {product.color}</p></div>
              <span className={"stock code " + (state === "In stock" ? "available" : state === "Low stock" ? "low" : "")}><i /> {state}</span>
            </div>
          </motion.article>;
        })}
      </motion.div>
      {stock?.source === "demo" && <p className="demo-note code">CONCEPT IMAGES / SAMPLE STOCK</p>}
    </div>
  </section>;
}

const values = [
  { icon: ShieldCheck, title: "Durability", text: "A sturdy shell and protective base handle daily wear." },
  { icon: Box, title: "Everyday use", text: "Simple to carry, clean and pack for the day ahead." },
  { icon: Wallet, title: "Affordability", text: "A daily essential with a lower cost per use as you keep using it." },
  { icon: Recycle, title: "Reusability", text: "Refill it with tap water and pack lunch from home." },
];

function Why() {
  return <section className="why section-pad" id="why">
    <div className="shell">
      <div className="section-kicker code"><span /> WHY RE:FILL</div>
      <div className="section-heading why-heading"><h2>Keep the good<br />stuff going<span>.</span></h2><p>Simple gear for the routines you repeat.</p></div>
      <div className="values">
        {values.map(({ icon: Icon, title, text }) => <article className="value" key={title}>
          <Icon aria-hidden="true" size={27} strokeWidth={1.45} />
          <h3>{title}</h3><p>{text}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

type FormKind = "feedback" | "bulk" | "newsletter";
type FormStatus = { tone: "pending" | "success" | "error"; text: string };

function SubmitForm({ kind, className, button, children }: { kind: FormKind; className?: string; button: string; children: ReactNode }) {
  const [status, setStatus] = useState<FormStatus | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status?.tone === "pending") return;
    const form = event.currentTarget;
    setStatus({ tone: "pending", text: "Saving…" });
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...Object.fromEntries(new FormData(form).entries()) }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus({ tone: "error", text: result.error || "Please try again." });
        return;
      }
      form.reset();
      const text = { feedback: "Thanks. Your feedback has been received.", bulk: "Thanks. Your inquiry has been received.", newsletter: "Your email has been added to the list." }[kind];
      setStatus({ tone: "success", text });
    } catch {
      setStatus({ tone: "error", text: "A connection error interrupted the submission. Please try again." });
    }
  }
  return <form className={className} onSubmit={submit}>
    {children}
    <button type="submit" className="submit-button code" disabled={status?.tone === "pending"}>{button} {status?.tone === "success" ? <Check size={16} /> : <ArrowUpRight size={16} />}</button>
    {status && <p className={"form-status " + status.tone} role={status.tone === "error" ? "alert" : "status"}>{status.text}</p>}
  </form>;
}

type LandingProps = {
  durabilityRating?: string;
  contact: { phone?: string; email?: string };
  locations: (string | undefined)[];
  socials: Record<string, string | undefined>;
};

function Contact({ phone, email }: LandingProps["contact"]) {
  return <section className="contact section-pad" id="contact">
    <div className="shell split">
      <div>
        <div className="section-kicker code"><span /> CUSTOMER PRIORITY CENTRE</div>
        <h2>We’re here<br />to help<span>.</span></h2>
        <p>Questions, suggestions or a problem with your gear? Send us a message. We’ll respond within 12 hours.</p>
        <dl className="contact-channels code">
          <div><dt>PRIORITY LINE</dt><dd>{phone ? <a href={"tel:" + phone.replace(/[^\d+]/g, "")}>{phone} <ArrowUpRight size={14} /></a> : "<priority number>"}</dd></div>
          <div><dt>EMAIL</dt><dd>{email ? <a href={"mailto:" + email}>{email} <ArrowUpRight size={14} /></a> : "<support email>"}</dd></div>
        </dl>
      </div>
      <SubmitForm kind="feedback" className="form-grid" button="Send feedback">
        <label>Name<input name="name" autoComplete="name" required maxLength={100} placeholder="Your name" /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
        <label className="full-row">Feedback<textarea name="message" required maxLength={2000} rows={3} placeholder="How can we help?" /></label>
      </SubmitForm>
    </div>
  </section>;
}

function Bulk() {
  return <section className="bulk section-pad" id="bulk">
    <div className="shell split">
      <div>
        <div className="section-kicker code"><span /> CORPORATE / BULK</div>
        <h2>Refill<br />together<span>.</span></h2>
        <p>Ordering for a team, an event or a shop? Share a few details about your order.</p>
      </div>
      <SubmitForm kind="bulk" className="form-grid" button="Send inquiry">
        <label>Company<input name="company" autoComplete="organization" required maxLength={150} placeholder="Company name" /></label>
        <label>Work email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
        <label>Quantity<input name="quantity" type="number" min={1} max={9999999} step={1} required placeholder="100" /></label>
        <label>Timeline<input name="timeline" required maxLength={150} placeholder="e.g. In four weeks" /></label>
      </SubmitForm>
    </div>
  </section>;
}

function Footer({ locations, socials }: Pick<LandingProps, "locations" | "socials">) {
  return <footer className="footer">
    <div className="shell">
      <div className="footer-content code">
        <div className="footer-brand"><a href="#top" className="wordmark" aria-label="RE:FILL home">refill<sup aria-hidden="true">✳</sup></a><p>// Reusable. Reliable. Refill.</p></div>
        <div><h2>SHOP LOCATIONS</h2><ul>{locations.map((location, index) => <li key={index}>{location || "Shop " + (index + 1) + " · Coming soon"}</li>)}</ul></div>
        <div><h2>SOCIALS</h2><ul>{Object.entries(socials).map(([label, href]) => <li key={label}>{href ? <a href={href}>{label} <ArrowUpRight size={13} /></a> : <span>{label} · Coming soon</span>}</li>)}</ul></div>
        <div><h2>NEWSLETTER</h2><SubmitForm kind="newsletter" className="newsletter" button="Subscribe"><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" name="email" autoComplete="email" type="email" required maxLength={254} placeholder="Email address" /></SubmitForm></div>
      </div>
      <div className="footer-bottom code"><span>© 2026 RE:FILL / All Rights Reserved.</span><a href="#top">Back to top <ArrowUpRight size={13} /></a></div>
    </div>
  </footer>;
}

export function Landing({ contact, locations, socials, durabilityRating }: LandingProps) {
  return <>
    <a className="skip-link" href="#collection">Skip to the collection</a>
    <main><Hero durabilityRating={durabilityRating} /><Collection /><Why /><Contact {...contact} /><Bulk /></main>
    <Footer locations={locations} socials={socials} />
  </>;
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { animate, AnimatePresence, motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { portfolioData as d } from "@/data/portfolio";
import { projects } from "@/data/projects";
import { faqItems } from "@/lib/seo";

const ease = [0.22, 1, 0.36, 1] as const;
const bySlug = (s: string) => projects.find((p) => p.slug === s)!;

/* ---------- hero: one sentence with images set into the type ---------- */

function Inline({ src, alt, wide = false }: { src: string; alt: string; wide?: boolean }) {
  return (
    <motion.span
      className={`abx-inline ${wide ? "wide" : ""}`}
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: wide ? "2.3em" : "1.5em", opacity: 1 }}
      transition={{ duration: 0.9, ease, delay: 0.5 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
    </motion.span>
  );
}

function Hero() {
  const now = d.experience[0];
  const words = (t: string, delay = 0) =>
    t.split(" ").map((w, i) => (
      <span key={w + i}>
        <span className="abx-w">
          <motion.span initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: delay + i * 0.035 }}>{w}</motion.span>
        </span>{" "}
      </span>
    ));
  return (
    <section className="abx-hero">
      <p className="script-heading">about me</p>
      <h1 className="abx-h1">
        {words("I'm Neel,", 0)}<Inline src={d.hero.profileImage} alt="Neel Sonawane" />{" "}
        {words("an AI developer from Pune who turns rough ideas", 0.1)}<Inline src={bySlug("leadpilot").visual ?? bySlug("leadpilot").mock.tilt} alt="" wide />{" "}
        {words("into products people actually open twice.", 0.45)}
      </h1>

      <div className="abx-hero-foot">
        <dl className="abx-spec">
          <div><dt>Currently</dt><dd>{now.role}, {now.company.split(" ·")[0]}</dd></div>
          <div><dt>Studying</dt><dd>Third-year Integrated B.Tech, AI &amp; Data Science, MIT-WPU</dd></div>
          <div><dt>Taking on</dt><dd>Freelance AI and full-stack builds</dd></div>
        </dl>
        <div className="abx-hero-btns">
          <Link href="/contact" className="ns-pill-btn dark">Start a project →</Link>
          <a href={d.contact.resume} target="_blank" rel="noopener noreferrer" className="ns-pill-btn">Résumé (PDF)</a>
        </div>
      </div>
    </section>
  );
}

/* ---------- numbers ---------- */

function Count({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

function Numbers() {
  const stats = [
    { n: projects.length, s: "", l: "projects shipped", k: "case study for each" },
    { n: 500, s: "+", l: "commits on GitHub", k: "github.com/neel-develops" },
    { n: d.achievements.filter((a) => a.category !== "Open Source").length, s: "", l: "hackathons", k: "SIH 2026 Top 100" },
    { n: d.certifications.length, s: "", l: "certifications", k: "Claude Code, n8n and more" }
  ];
  return (
    <section className="abx-nums">
      {stats.map((s) => (
        <div key={s.l} className="abx-num">
          <p className="abx-num-n"><Count to={s.n} suffix={s.s} /></p>
          <p className="abx-num-l">{s.l}</p>
          <p className="ns-mono abx-num-k">{s.k}</p>
        </div>
      ))}
    </section>
  );
}

/* ---------- capability index with a floating preview ---------- */

const CAPS = [
  { t: "AI engineering", d: "Choosing the model, writing the prompts, measuring the output. Making an LLM behave inside a real product.", work: ["prudence", "meditwin", "repomind"] },
  { t: "Agents & voice", d: "Tool-using agents that act on their own, including voice agents that call merchants in Hindi or English.", work: ["leadpilot", "nitroai", "open-cluely"] },
  { t: "Full-stack products", d: "Next.js, FastAPI and Postgres, with real auth and payments, deployed and monitored.", work: ["ledger", "railsync", "kin"] },
  { t: "Client websites", d: "Fast, considered sites and CRMs for small businesses, from the first call to launch day.", work: ["natural-remedies", "mr-boot-crm", "nostalux"] },
  { t: "Automation", d: "Workflows that run on their own: scrapers, mail merges, n8n flows and scheduled jobs.", work: ["freelanceflow", "doc-intel", "supportbot"] }
];

function Capabilities() {
  const [hover, setHover] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(0);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 26 }), sy = useSpring(y, { stiffness: 260, damping: 26 });
  const box = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <section className="abx-caps">
      <div className="abx-sec-head">
        <p className="script-heading">what i do</p>
        <h2>Five things I get hired for.</h2>
      </div>
      <div className="abx-cap-list" ref={box} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {CAPS.map((c, i) => (
          <div key={c.t} className={`abx-cap ${open === i ? "open" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}>
            <button className="abx-cap-row" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span className="ns-mono">{String(i + 1).padStart(2, "0")}</span>
              <span className="abx-cap-t">{c.t}</span>
              <span className="abx-cap-plus" aria-hidden="true" />
            </button>
            <motion.div initial={false} animate={{ height: open === i ? "auto" : 0, opacity: open === i ? 1 : 0 }} transition={{ duration: 0.45, ease }} style={{ overflow: "hidden" }}>
              <div className="abx-cap-body">
                <p>{c.d}</p>
                <div className="abx-cap-work">
                  {c.work.map((s) => {
                    const p = bySlug(s);
                    return p ? <Link key={s} href={`/work/${s}`}>{p.name} <i>↗</i></Link> : null;
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        ))}
        <AnimatePresence>
          {hover !== null && (
            <motion.div className="abx-float" style={{ left: sx, top: sy }} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.25 }}>
              <AnimatePresence mode="popLayout">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <motion.img key={hover} src={bySlug(CAPS[hover].work[0]).mock.frontSm} alt="" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.3 }} />
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ---------- process ---------- */

const STEPS = [
  { t: "Listen", d: "A call, a doc, or a voice note. I want the problem in your words before I touch a line of code." },
  { t: "Prototype", d: "A clickable version within days, so we argue about something real rather than a spec." },
  { t: "Ship", d: "Production code, deployed, with auth, data and the boring parts done properly." },
  { t: "Stay", d: "Fixes, small features and a person who answers when something breaks." }
];

function Process() {
  return (
    <section className="abx-proc">
      <div className="abx-sec-head">
        <p className="script-heading">how i work</p>
        <h2>From the first call to launch day.</h2>
      </div>
      <ol className="abx-steps">
        {STEPS.map((s, i) => (
          <motion.li key={s.t} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7, ease, delay: i * 0.08 }}>
            <span className="abx-step-n">{i + 1}</span>
            <b>{s.t}</b>
            <p>{s.d}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- dossier: photo, education, credentials ---------- */

function Dossier() {
  return (
    <section className="abx-dossier">
      <figure className="abx-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/travel-license.jpg" alt="Neel's travel licence card" loading="lazy" />
        <figcaption><span className="ns-mono">Field notes</span>Away from the keyboard, usually somewhere with a view.</figcaption>
      </figure>
      <div className="abx-files">
        <div className="abx-file">
          <span className="ns-mono">Education</span>
          <b>Integrated B.Tech, AI &amp; Data Science · third year</b>
          <p>Dr. Vishwanath Karad MIT World Peace University, Pune</p>
        </div>
        <div className="abx-file">
          <span className="ns-mono">Roles</span>
          <ul>
            {d.experience.slice(0, 4).map((e) => <li key={e.role + e.period}><b>{e.role}</b><em>{e.company.split(" ·")[0]} · {e.period}</em></li>)}
          </ul>
        </div>
        <div className="abx-file">
          <span className="ns-mono">Certificates</span>
          <ul>
            {d.certifications.map((c) => (
              <li key={c.title}><a href={encodeURI(c.file)} target="_blank" rel="noopener noreferrer"><b>{c.title}</b><em>{c.issuer} ↗</em></a></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- questions ---------- */

function Questions() {
  const items = faqItems();
  const [open, setOpen] = useState(0);
  return (
    <section className="abx-qa">
      <div className="abx-sec-head">
        <p className="script-heading">good questions</p>
        <h2>Things people ask before we start.</h2>
      </div>
      <div className="abx-qa-list">
        {items.map((it, i) => (
          <div key={it.q} className={`abx-q ${open === i ? "open" : ""}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span className="ns-mono">Q{i + 1}</span>
              <span className="abx-q-t">{it.q}</span>
              <span className="abx-cap-plus" aria-hidden="true" />
            </button>
            <motion.div initial={false} animate={{ height: open === i ? "auto" : 0, opacity: open === i ? 1 : 0 }} transition={{ duration: 0.4, ease }} style={{ overflow: "hidden" }}>
              <p>{it.a}</p>
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- page ---------- */

export function AboutPage() {
  return (
    <div className="abx">
      <Hero />
      <Numbers />
      <Capabilities />
      <Process />
      <Dossier />
      <section className="abx-story">
        <p className="script-heading">the longer version</p>
        <div>{d.about.map((p, i) => <p key={p} className={i === 0 ? "lead" : ""}>{p}</p>)}</div>
      </section>
      <Questions />
      <section className="abx-cta">
        <p>Have something in mind?</p>
        <Link href="/contact" className="abx-cta-link">Write me a brief <i>→</i></Link>
      </section>
    </div>
  );
}

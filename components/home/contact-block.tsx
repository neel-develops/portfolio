"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { portfolioData } from "@/data/portfolio";
import { useEmailForm, useLocalTime } from "@/components/site/shell";
import { IdCard } from "@/components/site/id-card";
import { GamePod } from "@/components/home/game-pod";

/* =====================================================================
   Contact studio: write the brief as one sentence (chips + inline
   fields), see it compose live, send it. Business card on the side.
   ===================================================================== */

const KINDS = ["an AI agent", "an LLM app", "a dashboard", "an automation", "a website", "something new"];
const WHEN = ["as soon as possible", "within a month", "this quarter", "whenever it's right"];
const BUDGET = ["under ₹25k", "₹25k – 75k", "₹75k – 2L", "₹2L+", "let's talk"];

/** inline select that cycles through options on click and opens a small list */
function Pick({ value, options, onChange, label }: { value: string; options: string[]; onChange: (v: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("mousedown", off);
    return () => window.removeEventListener("mousedown", off);
  }, [open]);
  return (
    <span className="cb-pick" ref={ref}>
      <button type="button" className="cb-pick-btn" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${value}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} initial={{ y: "60%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-60%", opacity: 0 }} transition={{ duration: 0.22 }}>{value}</motion.span>
        </AnimatePresence>
        <i aria-hidden="true">▾</i>
      </button>
      <AnimatePresence>
        {open && (
          <motion.span className="cb-pick-list" role="listbox" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }}>
            {options.map((o) => (
              <button type="button" key={o} role="option" aria-selected={o === value} className={o === value ? "on" : ""} onClick={() => { onChange(o); setOpen(false); }}>{o}</button>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/** inline text field that grows with its content */
function Blank({ name, value, onChange, placeholder, type = "text", required }: { name: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string; required?: boolean }) {
  return (
    <span className="cb-blank" data-v={value || placeholder}>
      <input size={1} name={name} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} aria-label={placeholder} autoComplete={name === "email" ? "email" : name === "name" ? "name" : "off"} />
    </span>
  );
}

export function ContactBlock({ standalone = false }: { standalone?: boolean }) {
  const c = portfolioData.contact;
  const time = useLocalTime();
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [kind, setKind] = useState(KINDS[0]);
  const [goal, setGoal] = useState("");
  const [when, setWhen] = useState(WHEN[1]);
  const [budget, setBudget] = useState(BUDGET[4]);
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const { state, submit } = useEmailForm(() => { setGoal(""); });

  const message = `Hi Neel, I'm ${name || "…"}${org ? ` from ${org}` : ""}. I need ${kind}${goal ? ` that ${goal}` : ""}, ${when}. Budget: ${budget}. Reach me at ${email || "…"}.`;
  const filled = [name, goal, email].filter(Boolean).length;

  const copy = async () => {
    try { await navigator.clipboard.writeText(c.email); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { window.location.href = `mailto:${c.email}`; }
  };


  return (
    <section className={`cb ${standalone ? "standalone" : ""}`} id="contact">
      <div className="cb-head">
        <div>
          <p className="script-heading">say hello</p>
          {standalone ? <h1 className="cb-h">Let&apos;s build{" "}<br />the thing.</h1> : <h2 className="cb-h">Let&apos;s build{" "}<br />the thing.</h2>}
        </div>
        <div className="cb-status">
          <p><i className="cb-live" /> {portfolioData.hero.badge}</p>
          <p className="cb-dim">Pune, India · {time} IST</p>
          <p className="cb-dim">Inbox checked every day</p>
        </div>
      </div>

      <div className="cb-grid">
        <form className="cb-brief" onSubmit={submit}>
          <div className="cb-brief-top">
            <span className="ns-mono">Project brief</span>
            <span className="ns-mono cb-progress"><b style={{ width: `${(filled / 3) * 100}%` }} />{filled}/3 blanks</span>
          </div>

          <p className="cb-sentence">
            Hi Neel, I&apos;m <Blank name="name" value={name} onChange={setName} placeholder="your name" required />
            {" "}from <Blank name="org" value={org} onChange={setOrg} placeholder="company (optional)" />.
            {" "}I need <Pick label="Project type" value={kind} options={KINDS} onChange={setKind} />
            {" "}that <Blank name="goal" value={goal} onChange={setGoal} placeholder="does what, for whom" required />,
            {" "}<Pick label="Timeline" value={when} options={WHEN} onChange={setWhen} />.
            {" "}Budget is <Pick label="Budget" value={budget} options={BUDGET} onChange={setBudget} />.
            {" "}Reach me at <Blank name="email" type="email" value={email} onChange={setEmail} placeholder="you@email.com" required />.
          </p>

          <input type="hidden" name="subject" value={`Project brief: ${kind}${org ? ` · ${org}` : ""}`} />
          <input type="hidden" name="message" value={message} />

          <div className="cb-send-row">
            <button className="cb-send" disabled={state === "sending"}>
              <span>{state === "sending" ? "Sending…" : state === "success" ? "Brief sent ✓" : "Send the brief"}</span>
              <i aria-hidden="true">→</i>
            </button>
            <p className="cb-note" aria-live="polite">
              {state === "success" ? "Got it. I'll reply with next steps." : state === "error" ? `That didn't go through. Email ${c.email} instead.` : "Lands in my inbox exactly as written above."}
            </p>
          </div>
        </form>

        <aside className="cb-side">
          <div className="cb-card">
            <IdCard />
            <p className="ns-mono cb-card-hint">Tap the card · LinkedIn QR on the back</p>
          </div>

          <button className="cb-mail" onClick={copy}>
            <span className="ns-mono">{copied ? "Copied to clipboard" : "Prefer email? Click to copy"}</span>
            <b>{c.email}</b>
          </button>

          <ul className="cb-links">
            <li>
              <a href={c.resume} target="_blank" rel="noopener noreferrer">
                <span>Résumé</span><em>PDF</em><i aria-hidden="true">↗</i>
              </a>
            </li>
          </ul>
        </aside>

        <div className="cb-pod">
          <span className="ns-mono">Elsewhere</span>
          <GamePod />
        </div>
      </div>
    </section>
  );
}

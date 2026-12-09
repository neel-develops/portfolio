"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useScroll, useTransform } from "framer-motion";
import { skillFolders, type Tool } from "@/data/skills";
import { portfolioData as d } from "@/data/portfolio";
import { projects } from "@/data/projects";
import { useLocalTime } from "@/components/site/shell";

/* =====================================================================
   A Y2K-era desktop (Luna-style blue chrome, rolling-hill wallpaper,
   taskbar + Start menu). Everything is original artwork drawn in CSS/SVG.
   ===================================================================== */

type App = "projects" | "skills" | "experience" | "hackathons" | "cmd" | "bin" | "about";
type Win = { id: App; min: boolean; max: boolean };

const TITLES: Record<App, string> = {
  projects: "My Projects",
  skills: "Skills",
  experience: "experience.txt - Notepad",
  hackathons: "Hackathons",
  cmd: "Command Prompt",
  bin: "Recycle Bin",
  about: "System Properties"
};

/* ---------- icons (SVG, original) ---------- */

function Ico({ app, size = 48 }: { app: App | "resume" | "github" | "linkedin" | "mail" | "folder"; size?: number }) {
  const s = { width: size, height: size };
  switch (app) {
    case "projects":
    case "folder":
    case "skills":
    case "hackathons":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <defs>
            <linearGradient id="xf1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a6" /><stop offset="1" stopColor="#f2b636" /></linearGradient>
            <linearGradient id="xf2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff3c4" /><stop offset="1" stopColor="#f6c34a" /></linearGradient>
          </defs>
          <path d="M4 10a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="url(#xf1)" stroke="#c98a12" strokeWidth="1" />
          <path d="M3 18a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3l-2 19a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#xf2)" stroke="#d29a22" strokeWidth="1" />
          {app === "projects" && <path d="M18 24h12v9H18z M21 22h6v2h-6z" fill="#3a6fd8" opacity=".85" />}
          {app === "skills" && <path d="M24 21l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#dc3545" />}
          {app === "hackathons" && <path d="M19 21h10v4a5 5 0 0 1-10 0z M22 30h4v3h3v2H19v-2h3z" fill="#e0a100" stroke="#a87200" strokeWidth=".8" />}
        </svg>
      );
    case "experience":
    case "resume":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <path d="M10 4h20l9 9v31H10z" fill="#fff" stroke="#8a9bb8" />
          <path d="M30 4v9h9" fill="#dfe7f5" stroke="#8a9bb8" />
          {app === "resume" ? (
            <><rect x="14" y="30" width="20" height="9" rx="1.5" fill="#dc3545" /><text x="24" y="37" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" fontFamily="Tahoma, sans-serif">PDF</text></>
          ) : null}
          {[16, 20, 24, app === "resume" ? 0 : 28, app === "resume" ? 0 : 32].filter(Boolean).map((y) => <rect key={y} x="14" y={y} width="20" height="1.6" fill="#7c8fb0" />)}
        </svg>
      );
    case "cmd":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="4" y="8" width="40" height="32" rx="2" fill="#1b1b1b" stroke="#6b7a99" />
          <rect x="4" y="8" width="40" height="6" rx="2" fill="#3b6fd8" />
          <path d="M10 21l6 4-6 4" stroke="#d8d8d8" strokeWidth="2.2" fill="none" />
          <rect x="19" y="28" width="10" height="2.2" fill="#d8d8d8" />
        </svg>
      );
    case "bin":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <defs><linearGradient id="xb" x1="0" x2="1"><stop offset="0" stopColor="#dfe9f7" /><stop offset=".5" stopColor="#ffffff" /><stop offset="1" stopColor="#b9c9e2" /></linearGradient></defs>
          <path d="M11 13h26l-3 30H14z" fill="url(#xb)" stroke="#7d8fae" />
          <ellipse cx="24" cy="13" rx="14" ry="3.5" fill="#eef3fb" stroke="#7d8fae" />
          <path d="M19 19l1 20M24 19v20M29 19l-1 20" stroke="#9fb1cf" strokeWidth="1.2" />
          <path d="M20 9l3-3 3 2" stroke="#2f9b39" strokeWidth="2" fill="none" />
        </svg>
      );
    case "about":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="6" y="8" width="36" height="25" rx="2" fill="#cfd8e8" stroke="#6b7a99" />
          <rect x="9" y="11" width="30" height="19" fill="#3a7bd5" />
          <path d="M9 26c8-6 18-6 30 0v4H9z" fill="#5fae36" />
          <path d="M18 33h12l2 6H16z" fill="#b7c3d9" stroke="#6b7a99" />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <circle cx="24" cy="24" r="19" fill="#24292f" />
          <path fill="#fff" d="M24 12a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 24 12z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="5" y="5" width="38" height="38" rx="6" fill="#0a66c2" />
          <path fill="#fff" d="M13 19h5v16h-5zM15.5 11a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8zM21 19h4.8v2.2h.1c.7-1.3 2.3-2.6 4.8-2.6 5.1 0 6 3.3 6 7.7V35h-5v-7.8c0-1.9 0-4.2-2.6-4.2s-3 2-3 4.1V35h-5z" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 48 48" style={s} aria-hidden="true">
          <rect x="5" y="11" width="38" height="27" rx="2" fill="#fff" stroke="#6b7a99" />
          <path d="M5 13l19 14 19-14" fill="none" stroke="#dc3545" strokeWidth="2.2" />
        </svg>
      );
  }
}

function ToolIcon({ tool }: { tool: Tool }) {
  const [broken, setBroken] = useState(false);
  if (!tool.icon || broken) {
    const initials = tool.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").map((w) => w[0]).join("").slice(0, 2);
    return <span className="xp-tile">{initials}</span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={tool.icon} alt="" loading="lazy" onError={() => setBroken(true)} />;
}

/* ---------- window contents ---------- */

function TaskPane({ groups }: { groups: { title: string; items: { label: string; act: () => void }[] }[] }) {
  return (
    <aside className="xp-task">
      {groups.map((g) => (
        <div key={g.title} className="xp-task-box">
          <p>{g.title}</p>
          <div>
            {g.items.map((it) => (
              <button key={it.label} onClick={it.act}>{it.label}</button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

function ProjectsWin({ compact }: { compact: boolean }) {
  const router = useRouter();
  const [sel, setSel] = useState(projects[0].slug);
  const p = projects.find((x) => x.slug === sel) ?? projects[0];
  return (
    <div className="xp-explorer">
      {!compact && (
        <aside className="xp-task">
          <div className="xp-task-box">
            <p>Details</p>
            <div className="xp-details">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.mock.frontSm} alt="" />
              <b>{p.name}</b>
              <span>{p.category} · {p.type}</span>
              <em>{p.tagline}</em>
              <Link href={`/work/${p.slug}`}>Open case study ›</Link>
            </div>
          </div>
          <div className="xp-task-box">
            <p>Other places</p>
            <div>
              <button onClick={() => router.push("/work")}>All work</button>
              <button onClick={() => window.open(d.contact.github, "_blank", "noopener,noreferrer")}>GitHub</button>
            </div>
          </div>
        </aside>
      )}
      <div className="xp-pane" data-lenis-prevent>
        <div className="xp-thumbs">
          {projects.map((x) => (
            <button
              key={x.slug}
              className={`xp-thumb ${sel === x.slug ? "sel" : ""}`}
              onClick={() => (compact ? router.push(`/work/${x.slug}`) : setSel(x.slug))}
              onDoubleClick={() => router.push(`/work/${x.slug}`)}
              title={`${x.name}: double-click to open`}
            >
              <span className="xp-thumb-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.mock.frontSm} alt="" loading="lazy" />
              </span>
              <span className="xp-thumb-name">{x.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SkillsWin({ compact }: { compact: boolean }) {
  const [f, setF] = useState(0);
  const folder = skillFolders[f];
  return (
    <div className="xp-explorer">
      {!compact && (
        <TaskPane
          groups={[{ title: "Folders", items: skillFolders.map((s, i) => ({ label: `${i === f ? "▸ " : ""}${s.name}`, act: () => setF(i) })) }]}
        />
      )}
      <div className="xp-pane" data-lenis-prevent>
        {compact && (
          <div className="xp-chips">
            {skillFolders.map((s, i) => <button key={s.name} className={i === f ? "on" : ""} onClick={() => setF(i)}>{s.name}</button>)}
          </div>
        )}
        <div className="xp-icons">
          {folder.tools.map((t) => (
            <div key={t.name} className="xp-tool">
              <span className="xp-tool-ico"><ToolIcon tool={t} /></span>
              <span>{t.name}</span>
            </div>
          ))}
        </div>
        <p className="xp-status">{folder.tools.length} objects · {folder.note}</p>
      </div>
    </div>
  );
}

function NotepadWin() {
  const text = d.experience
    .map((e) => `${e.role.toUpperCase()}\n${e.company}\n${e.period}\n${e.description}\n`)
    .join("\n----------------------------------------\n\n");
  return (
    <div className="xp-notepad">
      <div className="xp-menubar">{["File", "Edit", "Format", "View", "Help"].map((m) => <span key={m}>{m}</span>)}</div>
      <pre data-lenis-prevent>{text}</pre>
    </div>
  );
}

function HackathonsWin() {
  return (
    <div className="xp-detailsview" data-lenis-prevent>
      <table>
        <thead><tr><th>Name</th><th>Organizer</th><th>Result</th></tr></thead>
        <tbody>
          {d.achievements.map((a) => (
            <tr key={a.title}><td><Ico app="folder" size={16} /> {a.title}</td><td>{a.organization}</td><td>{a.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const BIN = [
  { n: "sleep_schedule.ics", t: "Calendar file", s: "0 KB" },
  { n: "tabs-vs-spaces.debate", t: "Unresolved", s: "∞ KB" },
  { n: "final_final_v7.psd", t: "Design file", s: "412 MB" },
  { n: "console.log('here').js", t: "JavaScript", s: "1 KB" },
  { n: "works-on-my-machine.txt", t: "Excuse", s: "2 KB" }
];

function BinWin() {
  return (
    <div className="xp-detailsview" data-lenis-prevent>
      <table>
        <thead><tr><th>Name</th><th>Type</th><th>Size</th></tr></thead>
        <tbody>{BIN.map((b) => <tr key={b.n}><td>{b.n}</td><td>{b.t}</td><td>{b.s}</td></tr>)}</tbody>
      </table>
      <p className="xp-status">{BIN.length} objects. Emptying is not recommended.</p>
    </div>
  );
}

function AboutWin() {
  const now = d.experience[0];
  return (
    <div className="xp-sysprops">
      <div className="xp-tabs"><span className="on">General</span><span>Hardware</span><span>Advanced</span></div>
      <div className="xp-sys-body">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.hero.profileImage} alt="Neel Sonawane" />
        <dl>
          <dt>Registered to:</dt><dd>Neel Sonawane<br />AI developer, full-stack builder</dd>
          <dt>Currently:</dt><dd>{now.role}<br />{now.company.split(" ·")[0]}</dd>
          <dt>Location:</dt><dd>Pune, India</dd>
          <dt>Uptime:</dt><dd>{projects.length} projects · {d.achievements.length} hackathons</dd>
        </dl>
      </div>
      <div className="xp-sys-foot">
        <Link href="/about" className="xp-btn">More about me</Link>
        <a href={d.contact.resume} target="_blank" rel="noopener noreferrer" className="xp-btn">Résumé</a>
      </div>
    </div>
  );
}

/* ---------- command prompt ---------- */

function CmdWin({ open }: { open: (a: App) => void }) {
  const router = useRouter();
  const [lines, setLines] = useState<string[]>([
    "NS Command Shell [Version 26.12]",
    "(c) Neel Sonawane. Type 'help' to see what I can do.",
    ""
  ]);
  const [val, setVal] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { body.current?.scrollTo(0, body.current.scrollHeight); }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const out: string[] = [`C:\\Users\\Neel>${raw}`];
    const [head, ...rest] = cmd.split(/\s+/);
    switch (head) {
      case "":
        break;
      case "help":
        out.push("  whoami       who is this guy", "  projects     list every project", "  open <name>  open a case study", "  skills       open the skills folder",
          "  experience   roles so far", "  contact      ways to reach me", "  resume       download the résumé", "  cls          clear the screen");
        break;
      case "whoami":
        out.push(`  Neel Sonawane. AI developer in Pune, ${d.experience[0].role} at ${d.experience[0].company.split(" ·")[0]}.`, "  Open to freelance projects.");
        break;
      case "projects":
      case "dir":
        projects.forEach((p) => out.push(`  ${p.name.padEnd(22, " ")} ${p.category}`));
        out.push(`        ${projects.length} project(s)`);
        break;
      case "open": {
        const q = rest.join(" ");
        const p = projects.find((x) => x.slug.includes(q) || x.name.toLowerCase().includes(q));
        if (q && p) { out.push(`  Opening ${p.name}...`); setTimeout(() => router.push(`/work/${p.slug}`), 500); }
        else out.push(`  Can't find '${q}'. Try 'projects'.`);
        break;
      }
      case "skills": out.push("  Opening Skills..."); open("skills"); break;
      case "experience": d.experience.forEach((e) => out.push(`  ${e.period.padEnd(20, " ")} ${e.role}`)); break;
      case "contact": out.push(`  email     ${d.contact.email}`, `  github    ${d.contact.github}`, `  linkedin  ${d.contact.linkedin}`); break;
      case "resume": out.push("  Downloading résumé..."); window.open(d.contact.resume, "_blank", "noopener,noreferrer"); break;
      case "cls": setLines([]); setVal(""); return;
      case "sudo": out.push("  Nice try."); break;
      case "exit": out.push("  There is no exit. Only more projects."); break;
      default: out.push(`  '${head}' is not recognized as a command. Type 'help'.`);
    }
    out.push("");
    setLines((l) => [...l, ...out]);
    setVal("");
  };

  return (
    <div className="xp-cmd" ref={body} onClick={() => input.current?.focus()} data-lenis-prevent>
      {lines.map((l, i) => <div key={i}>{l || "\u00a0"}</div>)}
      <form onSubmit={(e) => { e.preventDefault(); run(val); }} className="xp-cmd-line">
        <span>C:\Users\Neel&gt;</span>
        <input ref={input} value={val} onChange={(e) => setVal(e.target.value)} spellCheck={false} autoComplete="off" aria-label="Command" />
      </form>
    </div>
  );
}

/* ---------- window chrome ---------- */

function XpWindow({
  win, z, active, pos, compact, scale, onFocus, onClose, onMin, onMax, onMove, children
}: {
  win: Win; z: number; active: boolean; pos: { x: number; y: number }; compact: boolean; scale: number;
  onFocus: () => void; onClose: () => void; onMin: () => void; onMax: () => void; onMove: (dx: number, dy: number) => void;
  children: React.ReactNode;
}) {
  const drag = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button") || win.max) return;
    e.preventDefault();
    let lx = e.clientX, ly = e.clientY;
    const move = (ev: PointerEvent) => { onMove((ev.clientX - lx) / scale, (ev.clientY - ly) / scale); lx = ev.clientX; ly = ev.clientY; };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const max = win.max || compact;
  return (
    <motion.div
      className={`xp-win xp-win-${win.id} ${active ? "active" : ""} ${max ? "max" : ""}`}
      style={max ? { zIndex: z } : { left: pos.x, top: pos.y, zIndex: z }}
      initial={{ opacity: 0, scale: 0.9, y: 14 }}
      animate={win.min ? { opacity: 0, scale: 0.4, y: 400, pointerEvents: "none" } : { opacity: 1, scale: 1, y: 0, pointerEvents: "auto" }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onPointerDown={onFocus}
    >
      <div className="xp-title" onPointerDown={drag} onDoubleClick={() => !compact && onMax()}>
        <span className="xp-title-ico"><Ico app={win.id === "skills" || win.id === "projects" || win.id === "hackathons" ? "folder" : win.id} size={16} /></span>
        <span className="xp-title-txt">{TITLES[win.id]}</span>
        <span className="xp-title-btns">
          <button aria-label="Minimize" onClick={onMin} className="xp-tb-min" />
          {!compact && <button aria-label="Maximize" onClick={onMax} className="xp-tb-max" />}
          <button aria-label="Close" onClick={onClose} className="xp-tb-close" />
        </span>
      </div>
      {(win.id === "projects" || win.id === "skills" || win.id === "hackathons" || win.id === "bin") && (
        <div className="xp-toolbar">
          <span className="xp-menubar">{["File", "Edit", "View", "Favorites", "Tools", "Help"].map((m) => <span key={m}>{m}</span>)}</span>
          <span className="xp-address"><em>Address</em><b><Ico app="folder" size={14} /> C:\Neel\{TITLES[win.id]}</b></span>
        </div>
      )}
      <div className="xp-body">{children}</div>
    </motion.div>
  );
}

/* ---------- desktop ---------- */

const DESK: { app: App | "resume" | "github"; label: string }[] = [
  { app: "projects", label: "My Projects" },
  { app: "skills", label: "Skills" },
  { app: "experience", label: "experience.txt" },
  { app: "hackathons", label: "Hackathons" },
  { app: "cmd", label: "Command Prompt" },
  { app: "resume", label: "Résumé.pdf" },
  { app: "github", label: "GitHub" },
  { app: "bin", label: "Recycle Bin" }
];

const WIDE = { w: 1180, h: 738 };
const COMPACT = { w: 620, h: 900 };

export function XpDesktop() {
  const section = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const time = useLocalTime();
  const inView = useInView(section, { once: true, amount: 0.35 });
  const [scale, setScale] = useState(1);
  const [compact, setCompact] = useState(false);
  const D = compact ? COMPACT : WIDE;
  const [stage, setStage] = useState<"boot" | "welcome" | "desk" | "off">("boot");
  const [wins, setWins] = useState<Win[]>([]);
  const [order, setOrder] = useState<App[]>([]);
  const [pos, setPos] = useState<Partial<Record<App, { x: number; y: number }>>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [start, setStart] = useState(false);
  const [balloon, setBalloon] = useState(false);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start start"] });
  const monScale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const monRotate = useTransform(scrollYProgress, [0, 1], [12, 0]);

  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const small = el.clientWidth < 600;
      setCompact(small);
      setScale(el.clientWidth / (small ? COMPACT.w : WIDE.w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // boot when it first scrolls into view
  useEffect(() => {
    if (!inView || stage !== "boot") return;
    const t = setTimeout(() => setStage("welcome"), 2300);
    return () => clearTimeout(t);
  }, [inView, stage]);

  useEffect(() => {
    if (stage !== "desk") return;
    const a = setTimeout(() => setBalloon(true), 900);
    const b = setTimeout(() => setBalloon(false), 9000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [stage]);

  const focus = useCallback((id: App) => {
    setOrder((o) => [...o.filter((x) => x !== id), id]);
    setWins((ws) => ws.map((w) => (w.id === id ? { ...w, min: false } : w)));
  }, []);

  const open = useCallback((a: App | "resume" | "github") => {
    setStart(false);
    if (a === "resume") { window.open(d.contact.resume, "_blank", "noopener,noreferrer"); return; }
    if (a === "github") { window.open(d.contact.github, "_blank", "noopener,noreferrer"); return; }
    setWins((ws) => {
      if (ws.some((w) => w.id === a)) return ws;
      const k = ws.length;
      setPos((p) => ({ ...p, [a]: p[a] ?? { x: 150 + k * 36, y: 40 + k * 30 } }));
      return [...ws, { id: a, min: false, max: false }];
    });
    focus(a);
  }, [focus]);

  const close = (id: App) => { setWins((ws) => ws.filter((w) => w.id !== id)); setOrder((o) => o.filter((x) => x !== id)); };
  const top = order.filter((id) => wins.find((w) => w.id === id && !w.min)).at(-1);

  const taskClick = (id: App) => {
    const w = wins.find((x) => x.id === id);
    if (!w) return;
    if (!w.min && top === id) setWins((ws) => ws.map((x) => (x.id === id ? { ...x, min: true } : x)));
    else focus(id);
  };

  const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

  const turnOff = () => { setStart(false); setWins([]); setOrder([]); setStage("off"); };

  return (
    <section ref={section} className="xp-sec">
      <div className="xp-head">
        <p className="script-heading on-dark">my setup</p>
        <h2 className="xp-h2">Log in to my desktop.</h2>
        <p className="xp-copy">
          Projects, skills, experience and a working command prompt, sorted the way a 2003 desktop would.
          Double-click (or tap) anything.
        </p>
      </div>

      <div className="xp-stage">
      <motion.div className="xp-monitor" style={{ scale: monScale, rotateX: monRotate }}>
        <div className="xp-bezel">
          <div className="xp-screen" ref={screenRef} style={{ aspectRatio: compact ? `${COMPACT.w} / ${COMPACT.h}` : `${WIDE.w} / ${WIDE.h}` }} onClick={() => { setSel(null); setStart(false); }}>
            <div className={`xp-canvas ${compact ? "compact" : ""}`} style={{ width: D.w, height: D.h, transform: `scale(${scale})` }}>
              <div className="xp-wall" aria-hidden="true"><i className="c1" /><i className="c2" /><i className="c3" /><b /></div>

              {/* desktop icons */}
              <div className="xp-desk-icons">
                {DESK.map((it) => (
                  <button
                    key={it.label}
                    className={`xp-dicon ${sel === it.label ? "sel" : ""}`}
                    onClick={(e) => { e.stopPropagation(); setSel(it.label); if (touch || compact) open(it.app); }}
                    onDoubleClick={(e) => { e.stopPropagation(); open(it.app); }}
                  >
                    <Ico app={it.app === "resume" ? "resume" : it.app === "github" ? "github" : it.app} size={compact ? 58 : 46} />
                    <span>{it.label}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {wins.map((w) => (
                  <XpWindow
                    key={w.id}
                    win={w}
                    z={10 + order.indexOf(w.id)}
                    active={top === w.id}
                    pos={pos[w.id] ?? { x: 160, y: 50 }}
                    compact={compact}
                    scale={scale}
                    onFocus={() => focus(w.id)}
                    onClose={() => close(w.id)}
                    onMin={() => setWins((ws) => ws.map((x) => (x.id === w.id ? { ...x, min: true } : x)))}
                    onMax={() => setWins((ws) => ws.map((x) => (x.id === w.id ? { ...x, max: !x.max } : x)))}
                    onMove={(dx, dy) => setPos((p) => {
                      const c = p[w.id] ?? { x: 160, y: 50 };
                      return { ...p, [w.id]: { x: Math.min(D.w - 140, Math.max(-300, c.x + dx)), y: Math.min(D.h - 80, Math.max(0, c.y + dy)) } };
                    })}
                  >
                    {w.id === "projects" && <ProjectsWin compact={compact} />}
                    {w.id === "skills" && <SkillsWin compact={compact} />}
                    {w.id === "experience" && <NotepadWin />}
                    {w.id === "hackathons" && <HackathonsWin />}
                    {w.id === "cmd" && <CmdWin open={open} />}
                    {w.id === "bin" && <BinWin />}
                    {w.id === "about" && <AboutWin />}
                  </XpWindow>
                ))}
              </AnimatePresence>

              {/* start menu */}
              <AnimatePresence>
                {start && (
                  <motion.div
                    className="xp-start"
                    onClick={(e) => e.stopPropagation()}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 16 }}
                    transition={{ duration: 0.16 }}
                  >
                    <div className="xp-start-head">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={d.hero.profileImage} alt="" />
                      <b>Neel Sonawane</b>
                    </div>
                    <div className="xp-start-cols">
                      <div className="xp-start-left">
                        {([["projects", "My Projects", "23 case studies"], ["cmd", "Command Prompt", "type help"], ["skills", "Skills", "tools I use"]] as const).map(([a, l, s]) => (
                          <button key={a} onClick={() => open(a)}><Ico app={a} size={30} /><span><b>{l}</b><small>{s}</small></span></button>
                        ))}
                        <hr />
                        <button onClick={() => open("resume")}><Ico app="resume" size={24} /><span>Résumé.pdf</span></button>
                        <a href={d.contact.linkedin} target="_blank" rel="noopener noreferrer"><Ico app="linkedin" size={24} /><span>LinkedIn</span></a>
                        <a href={`mailto:${d.contact.email}`}><Ico app="mail" size={24} /><span>Email me</span></a>
                      </div>
                      <div className="xp-start-right">
                        <button onClick={() => router.push("/work")}><Ico app="folder" size={22} />All Work</button>
                        <button onClick={() => open("experience")}><Ico app="experience" size={22} />Experience</button>
                        <button onClick={() => open("hackathons")}><Ico app="hackathons" size={22} />Hackathons</button>
                        <hr />
                        <button onClick={() => open("about")}><Ico app="about" size={22} />System Properties</button>
                        <button onClick={() => router.push("/about")}><Ico app="about" size={22} />About Neel</button>
                        <button onClick={() => router.push("/contact")}><Ico app="mail" size={22} />Contact</button>
                      </div>
                    </div>
                    <div className="xp-start-foot">
                      <button onClick={() => { setStart(false); setWins([]); setOrder([]); setStage("welcome"); }}><i className="xp-logoff" />Log Off</button>
                      <button onClick={turnOff}><i className="xp-power" />Turn Off</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* taskbar */}
              <div className="xp-taskbar" onClick={(e) => e.stopPropagation()}>
                <button className={`xp-startbtn ${start ? "on" : ""}`} onClick={() => setStart((s) => !s)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand/ns-logo-sm.webp" alt="" />
                  <span>start</span>
                </button>
                <div className="xp-tasks">
                  {wins.map((w) => (
                    <button key={w.id} className={top === w.id ? "on" : ""} onClick={() => taskClick(w.id)}>
                      <Ico app={w.id === "skills" || w.id === "projects" || w.id === "hackathons" ? "folder" : w.id} size={16} />
                      <span>{TITLES[w.id]}</span>
                    </button>
                  ))}
                </div>
                <div className="xp-tray">
                  <a href={d.contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Ico app="github" size={16} /></a>
                  <a href={d.contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Ico app="linkedin" size={16} /></a>
                  <span className="xp-clock">{time}</span>
                </div>
                <AnimatePresence>
                  {balloon && (
                    <motion.div className="xp-balloon" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => setBalloon(false)}>
                      <b>Welcome back</b>
                      <p>{compact ? "Tap" : "Double-click"} a folder to open it, or open Command Prompt and type <code>help</code>.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* boot / welcome / off screens */}
              <AnimatePresence>
                {stage === "boot" && (
                  <motion.div className="xp-boot" key="boot" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/brand/ns-logo.webp" alt="" />
                    <p>neel<b>.dev</b></p>
                    <div className="xp-boot-bar"><i /><i /><i /></div>
                    <small>Loading projects, skills and caffeine</small>
                  </motion.div>
                )}
                {stage === "welcome" && (
                  <motion.div className="xp-welcome" key="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                    <div className="xp-welcome-band top" />
                    <div className="xp-welcome-mid">
                      <div className="xp-welcome-l">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/brand/ns-logo.webp" alt="" />
                        <p>To begin, click my name</p>
                      </div>
                      <button className="xp-user" onClick={() => setStage("desk")}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={d.hero.profileImage} alt="" />
                        <span><b>Neel Sonawane</b><small>AI developer · {projects.length} projects</small></span>
                      </button>
                    </div>
                    <div className="xp-welcome-band bot">
                      <button onClick={turnOff}><i className="xp-power" />Turn off</button>
                      <span>After you log on, double-click anything to open it.</span>
                    </div>
                  </motion.div>
                )}
                {stage === "off" && (
                  <motion.button className="xp-off" key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setStage("boot")}>
                    <span>It&apos;s now safe to close this tab.</span>
                    <small>(Please don&apos;t. Click to turn it back on.)</small>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
          <div className="xp-chin"><span>NS</span><i /></div>
        </div>
        <div className="xp-stand"><i /></div>
      </motion.div>
      </div>
    </section>
  );
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { lockScroll } from "@/components/lenis-provider";
import { portfolioData as d } from "@/data/portfolio";
import { projects } from "@/data/projects";

/* =====================================================================
   Command menu: search pages, projects and actions; arrow keys + enter;
   live preview on the right. Opens from the nav pill or Ctrl/⌘ + K.
   ===================================================================== */

type Item = {
  id: string;
  group: "Pages" | "Projects" | "Actions";
  label: string;
  hint: string;
  keys?: string;
  run: () => void;
  preview: { kind: "page"; title: string; body: string; stat: string } | { kind: "project"; img: string; title: string; body: string; meta: string } | { kind: "action"; glyph: string; body: string };
};

export function CommandMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const [toast, setToast] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const c = d.contact;

  const go = (href: string) => () => { onClose(); router.push(href); };
  const ext = (url: string) => () => { onClose(); window.open(url, "_blank", "noopener,noreferrer"); };

  const items = useMemo<Item[]>(() => [
    { id: "home", group: "Pages", label: "Home", hint: "Start here", keys: "G H", run: go("/"),
      preview: { kind: "page", title: "Home", body: "Featured work, the desktop, experience, hackathons and a way to reach me.", stat: `${projects.filter((p) => p.featured).length} featured builds` } },
    { id: "work", group: "Pages", label: "Work", hint: "Every project", keys: "G W", run: go("/work"),
      preview: { kind: "page", title: "Work", body: "Every project with a case study: screens, launch films, stack and team.", stat: `${projects.length} projects` } },
    { id: "about", group: "Pages", label: "About", hint: "Who I am", keys: "G A", run: go("/about"),
      preview: { kind: "page", title: "About", body: "What I do, how I work, where I've been and answers to the usual questions.", stat: `${d.experience.length} roles · ${d.achievements.length} hackathons` } },
    { id: "contact", group: "Pages", label: "Contact", hint: "Start a project", keys: "G C", run: go("/contact"),
      preview: { kind: "page", title: "Contact", body: "Write a brief in one sentence, or grab my card.", stat: "Usually replies within 24h" } },
    ...projects.map<Item>((p) => ({
      id: p.slug, group: "Projects", label: p.name, hint: p.category, run: go(`/work/${p.slug}`),
      preview: { kind: "project", img: p.mock.frontSm, title: p.name, body: p.tagline, meta: [p.type, p.film ? "Launch film" : "", p.team ? `Team · ${p.team.members.length}` : ""].filter(Boolean).join(" · ") }
    })),
    { id: "copy", group: "Actions", label: "Copy email", hint: c.email, run: () => {
        navigator.clipboard?.writeText(c.email).then(() => setToast("Email copied")).catch(() => { window.location.href = `mailto:${c.email}`; });
      }, preview: { kind: "action", glyph: "@", body: `Copies ${c.email} to your clipboard.` } },
    { id: "resume", group: "Actions", label: "Download résumé", hint: "PDF", run: ext(c.resume), preview: { kind: "action", glyph: "↓", body: "Everything on one page." } },
    { id: "github", group: "Actions", label: "Open GitHub", hint: "neel-develops", run: ext(c.github), preview: { kind: "action", glyph: "{ }", body: "Repos, commits and the code behind the case studies." } },
    { id: "linkedin", group: "Actions", label: "Open LinkedIn", hint: "Connect", run: ext(c.linkedin), preview: { kind: "action", glyph: "in", body: "Experience, posts and endorsements." } }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [c.email, c.resume, c.github, c.linkedin]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items.filter((it) => it.group !== "Projects" || projects.find((p) => p.slug === it.id)?.featured);
    return items.filter((it) => `${it.label} ${it.hint} ${it.group}`.toLowerCase().includes(s));
  }, [q, items]);

  const active = filtered[Math.min(idx, filtered.length - 1)];

  useEffect(() => { setIdx(0); }, [q]);
  useEffect(() => {
    if (!open) return;
    setQ(""); setIdx(0);
    lockScroll(true);
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 60);
    return () => { clearTimeout(t); lockScroll(false); };
  }, [open]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(""), 1600); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => (i + 1) % Math.max(1, filtered.length)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => (i - 1 + filtered.length) % Math.max(1, filtered.length)); }
    else if (e.key === "Enter" && active) { e.preventDefault(); active.run(); }
    else if (e.key === "Escape") onClose();
  };

  let n = -1;
  const groups = (["Pages", "Projects", "Actions"] as const).map((g) => ({ g, rows: filtered.filter((it) => it.group === g) })).filter((x) => x.rows.length);
  const current = (it: Item) => it.group === "Pages" && (it.id === "home" ? path === "/" : path.startsWith(`/${it.id}`));

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="cm-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onMouseDown={onClose}>
          <motion.div
            className="cm"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKey}
          >
            <div className="cm-search">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Where to? Search pages, projects, actions"
                aria-label="Search the site"
                aria-activedescendant={active ? `cm-${active.id}` : undefined}
                aria-controls="cm-list"
              />
              <button className="cm-esc" onClick={onClose}>esc</button>
            </div>

            <div className="cm-main">
              <div className="cm-list" id="cm-list" role="listbox" ref={list} data-lenis-prevent>
                {groups.map(({ g, rows }) => (
                  <div key={g} className="cm-group">
                    <p className="cm-group-t">{g}{g === "Projects" && !q && <span> · featured, type to search all {projects.length}</span>}</p>
                    {rows.map((it) => {
                      n += 1;
                      const i = n;
                      return (
                        <button
                          key={it.id}
                          id={`cm-${it.id}`}
                          data-i={i}
                          role="option"
                          aria-selected={active?.id === it.id}
                          className={`cm-row ${active?.id === it.id ? "on" : ""}`}
                          onMouseMove={() => idx !== i && setIdx(i)}
                          onClick={it.run}
                        >
                          <span className="cm-row-l">{it.label}{current(it) && <em className="cm-here">you are here</em>}</span>
                          <span className="cm-row-r">{it.keys ? <kbd>{it.keys}</kbd> : it.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
                {!filtered.length && <p className="cm-empty">Nothing matches &ldquo;{q}&rdquo;. Try &ldquo;AI&rdquo;, &ldquo;hackathon&rdquo; or a project name.</p>}
              </div>

              <div className="cm-preview" aria-hidden="true">
                <AnimatePresence mode="wait">
                  {active && (
                    <motion.div key={active.id} className="cm-pv" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                      {active.preview.kind === "project" && (
                        <>
                          <div className="cm-pv-img">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={active.preview.img} alt="" />
                          </div>
                          <b>{active.preview.title}</b>
                          <p>{active.preview.body}</p>
                          <span className="cm-pv-meta">{active.preview.meta}</span>
                        </>
                      )}
                      {active.preview.kind === "page" && (
                        <>
                          <span className="cm-pv-big">{active.preview.title}</span>
                          <p>{active.preview.body}</p>
                          <span className="cm-pv-meta">{active.preview.stat}</span>
                        </>
                      )}
                      {active.preview.kind === "action" && (
                        <>
                          <span className="cm-pv-glyph">{active.preview.glyph}</span>
                          <p>{active.preview.body}</p>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="cm-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
              <span><kbd>↵</kbd> open</span>
              <span className="cm-foot-hide"><kbd>G</kbd> then <kbd>W</kbd> jumps to Work, anywhere</span>
              <span className="cm-status"><i className="ns-dot" />{d.hero.badge}</span>
            </div>
            <AnimatePresence>{toast && <motion.p className="cm-toast" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{toast}</motion.p>}</AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Ctrl/⌘+K opens the menu; "G then H/W/A/C" jumps between pages. */
export function useMenuShortcuts(openMenu: () => void) {
  const router = useRouter();
  useEffect(() => {
    let g = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openMenu(); return; }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "g") { g = Date.now(); return; }
      if (Date.now() - g < 900) {
        const to = { h: "/", w: "/work", a: "/about", c: "/contact" }[k];
        if (to) { g = 0; router.push(to); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openMenu, router]);
}

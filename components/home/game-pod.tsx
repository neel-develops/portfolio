"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { portfolioData as d } from "@/data/portfolio";

/* Chrome handheld: four live keys on the screen, the D-pad moves the
   highlight, A opens it, B goes to the contact page.
   Hotspot positions are percentages of /brand/handheld.webp (700×1005). */

const KEYS = [
  { id: "x", label: "X", href: "https://x.com/neel_develops", x: 33.9, y: 23.6 },
  { id: "in", label: "LinkedIn", href: d.contact.linkedin, x: 66.4, y: 23.6 },
  { id: "gh", label: "GitHub", href: d.contact.github, x: 33.9, y: 42.1 },
  { id: "mail", label: "Email", href: `mailto:${d.contact.email}`, x: 66.4, y: 42.1 }
];
const DPAD = [
  { dir: "up", x: 26.9, y: 64.7 },
  { dir: "down", x: 26.9, y: 77.3 },
  { dir: "left", x: 17.6, y: 70.9 },
  { dir: "right", x: 36.1, y: 70.9 }
] as const;

export function GamePod({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [sel, setSel] = useState(0);
  const [down, setDown] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const tap = (id: string) => { setDown(id); setTimeout(() => setDown(null), 160); };
  const launch = (i: number) => {
    const k = KEYS[i];
    setSel(i);
    tap(k.id);
    setMsg(`Opening ${k.label}`);
    setTimeout(() => {
      if (k.href.startsWith("mailto:")) window.location.href = k.href;
      else window.open(k.href, "_blank", "noopener,noreferrer");
      setMsg("");
    }, 380);
  };
  const move = (dir: (typeof DPAD)[number]["dir"]) => {
    tap(dir);
    setSel((s) => {
      const col = s % 2, row = Math.floor(s / 2);
      if (dir === "left" || dir === "right") return row * 2 + (1 - col);
      return (1 - row) * 2 + col;
    });
  };

  return (
    <div className={`hh ${className}`}>
      <div className="hh-body">
        <Image src="/brand/handheld.webp" alt="Chrome handheld with X, LinkedIn, GitHub and email keys" width={700} height={1005} className="hh-img" sizes="(max-width: 760px) 70vw, 260px" />

        {KEYS.map((k, i) => (
          <button
            key={k.id}
            className={`hh-key ${sel === i ? "sel" : ""} ${down === k.id ? "down" : ""}`}
            style={{ left: `${k.x}%`, top: `${k.y}%` }}
            onClick={() => launch(i)}
            onMouseEnter={() => setSel(i)}
            aria-label={k.label}
            title={k.label}
          />
        ))}

        {DPAD.map((p) => (
          <button key={p.dir} className={`hh-dpad ${down === p.dir ? "down" : ""}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => move(p.dir)} aria-label={`D-pad ${p.dir}`} />
        ))}

        <button className={`hh-btn ${down === "a" ? "down" : ""}`} style={{ left: "82.3%", top: "66.7%" }} onClick={() => { tap("a"); launch(sel); }} aria-label={`A: open ${KEYS[sel].label}`} title="A · open" />
        <button className={`hh-btn ${down === "b" ? "down" : ""}`} style={{ left: "64.7%", top: "74.1%" }} onClick={() => { tap("b"); setMsg("Opening contact"); setTimeout(() => { setMsg(""); router.push("/contact"); }, 380); }} aria-label="B: contact page" title="B · contact" />

        <AnimatePresence>
          {msg && (
            <motion.p className="hh-toast" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} aria-live="polite">
              {msg}<i>_</i>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p className="hh-hint"><b>D-pad</b> to choose · <b>A</b> opens <span>{KEYS[sel].label}</span> · <b>B</b> contact</p>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { portfolioData as d } from "@/data/portfolio";
import { projects } from "@/data/projects";
import { useLocalTime } from "@/components/site/shell";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.9, ease, delay }
});

/** Profile card: tilts toward the pointer, sticker on the corner. */
function ProfileCard() {
  const now = d.experience[0];
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(d.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${d.contact.email}`;
    }
  };
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 150, damping: 18 });

  return (
    <motion.div className="hx-card-wrap" {...rise(0.35)}>
      <motion.article
        className="hx-card"
        style={{ rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => { mx.set(0); my.set(0); }}
      >
        <div className="hx-card-top">
          <div className="avatar-shell hx-avatar">
            <div className="avatar-cut avatar-cut-1"><div className="avatar-circle avatar-circle-1" /></div>
            <div className="avatar-cut avatar-cut-2"><div className="avatar-circle avatar-circle-2" /></div>
            <div className="avatar-cut avatar-cut-3"><div className="avatar-circle avatar-circle-3" /></div>
            <div className="avatar-main">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.hero.profileImage} alt={d.hero.name} />
            </div>
          </div>
          <a className="hx-chip" href={d.contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub: neel-develops">
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.6c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.08-2.7-1.08-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.66 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>
            @neel-develops
          </a>
        </div>

        <h2 className="hx-card-name">{d.hero.name}<span>.</span></h2>
        <p className="hx-card-role">AI Developer · Agentic AI · Full-stack</p>
        <p className="hx-card-tag">Agents, automation &amp; <em>the apps around them.</em></p>

        <dl className="hx-card-rows">
          <div><dt>Now</dt><dd>{now.role} · {now.company.split(" ·")[0].replace(" Pvt. Ltd.", "")}</dd></div>
          <div><dt>Based</dt><dd>Pune, India</dd></div>
          <div><dt>Stack</dt><dd>Python · TypeScript · Next.js</dd></div>
        </dl>

        <div className="hx-card-actions">
          <a className="hx-btn hx-btn-dark" href={d.contact.resume} target="_blank" rel="noopener noreferrer">Résumé <span>↓</span></a>
          <button type="button" className="hx-btn" onClick={copyEmail} aria-live="polite" title={d.contact.email}>
            {copied ? <>Email copied <span>✓</span></> : <>Copy email <span>⧉</span></>}
          </button>
        </div>

        <span className="hx-sticker" aria-hidden="true">AI + full-stack ✦</span>
      </motion.article>
    </motion.div>
  );
}

export function Hero() {
  const time = useLocalTime();
  const letters = "Neel".split("");
  return (
    <section className="hero-section hx">
      <div className="liquid-blob-1" />
      <div className="liquid-blob-2" />

      <div className="hx-inner">
        <div className="hx-copy">
          <motion.p className="hx-status" {...rise(0)}>
            <span className="hx-live" /> {d.hero.badge}
            <b>·</b> Pune, IN <b>·</b> <span className="hx-time">{time} IST</span>
          </motion.p>

          <motion.p className="hx-hello" {...rise(0.08)}>hello, i am</motion.p>
          <div className="hx-name-wrap">
            <h1 className="hx-name">
              {letters.map((l, i) => (
                <motion.span
                  key={i}
                  className="hx-l"
                  style={{ ["--i" as string]: i }}
                  initial={{ opacity: 0, y: "40%", filter: "blur(22px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 1.1, ease, delay: 0.12 + i * 0.09 }}
                  whileHover={{ y: -8, filter: "blur(1.5px)", transition: { type: "spring", bounce: 0.5, duration: 0.4 } }}
                >
                  {l}
                </motion.span>
              ))}
              <motion.span className="hx-dot" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: "spring", bounce: 0.5 }}>.</motion.span>
              <span className="sr-only"> Sonawane, AI developer and freelance full-stack builder in Pune, India</span>
            </h1>
          </div>

          <motion.p className="hx-line" {...rise(0.3)}>
            I build intelligence <em>through code.</em>
          </motion.p>

          <motion.div className="hx-ctas" {...rise(0.42)}>
            <Link href="/contact" className="hx-btn hx-btn-dark hx-btn-lg">Hire me as a freelancer <span>→</span></Link>
            <Link href="/work" className="hx-btn hx-btn-lg">See my work <span>↗</span></Link>
          </motion.div>

          <motion.ul className="hx-stats" {...rise(0.52)}>
            <li><b>{projects.length}</b> projects shipped</li>
            <li><b>500+</b> commits</li>
            <li><b>Top 100</b> SIH 2026</li>
          </motion.ul>
        </div>

        <ProfileCard />
      </div>
    </section>
  );
}

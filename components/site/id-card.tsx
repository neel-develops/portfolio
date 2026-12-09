"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";
import QRCode from "qrcode";
import { portfolioData as d } from "@/data/portfolio";

/** Chrome ID card: follows the pointer, flips on tap, back carries a LinkedIn QR. */
export function IdCard({ lanyard = false }: { lanyard?: boolean }) {
  const [qr, setQr] = useState("");
  const [flipped, setFlipped] = useState(false);
  const rx = useSpring(0, { stiffness: 120, damping: 16 });
  const ry = useSpring(0, { stiffness: 120, damping: 16 });
  const flip = useSpring(0, { stiffness: 90, damping: 15 });
  const rotY = useTransform(() => ry.get() + flip.get());
  useEffect(() => { flip.set(flipped ? 180 : 0); }, [flipped, flip]);

  useEffect(() => {
    QRCode.toString(d.contact.linkedin, { type: "svg", margin: 0, color: { dark: "#141a2b", light: "#00000000" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, []);

  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 26);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return (
    <div className="idc-wrap">
      {lanyard && <div className="idc-lanyard" aria-hidden="true"><i /><b /></div>}
      <motion.button
        className="idc"
        style={{ rotateX: rx, rotateY: rotY }}
        onClick={() => setFlipped((f) => !f)}
        onPointerMove={tilt}
        onPointerLeave={reset}
        aria-label={flipped ? "Card back with a QR code to LinkedIn. Tap to flip." : "Neel Sonawane's card. Tap to flip for a LinkedIn QR code."}
      >
        <span className="idc-face idc-front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/idcard-front.webp" alt="" className="idc-art" draggable={false} />
          <span className="idc-brand">NEEL<b>DEV</b></span>
          <span className="idc-text">
            <span className="idc-hello">hello my name is...</span>
            <span className="idc-name">Neel</span>
            <span className="idc-rule" />
            <span className="idc-field">&gt; based in: pune, india</span>
            <span className="idc-field">&gt; position:<br />ai developer,<br />full-stack builder</span>
            <span className="idc-field">&gt; valid thru: ∞</span>
          </span>
          <span className="idc-pill">FRONTAL VIEW<br />id number:0423</span>
        </span>

        <span className="idc-face idc-back">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/idcard-back.webp" alt="" className="idc-art" draggable={false} />
          <span className="idc-qr-box">
            <span className="idc-qr" dangerouslySetInnerHTML={{ __html: qr }} />
            <span className="idc-qr-cap">SCAN → LINKEDIN</span>
          </span>
          <span className="idc-brand-back">NEEL-DEVELOPS ✦</span>
        </span>
      </motion.button>
    </div>
  );
}

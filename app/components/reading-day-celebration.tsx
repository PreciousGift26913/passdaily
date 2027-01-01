"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "./reading-day-celebration.module.css";

type Celebration = { day: number; sequence: number; prayer: boolean };
const CELEBRATION_MS = 9000;
const palette = ["#0b8c53", "#3ac789", "#f4c54f", "#f5e4b6", "#ec4267", "#b979db", "#58bee3", "#ff9e56", "#f28bb2"];
const heartColors = ["#c51f42", "#ed3657", "#ef718b", "#f599b7"];
const starColors = ["#ffda53", "#f9b936", "#ffe7a3", "#e5b34f"];
const shapes = ["foil", "heart", "star", "ribbon", "diamond", "foil", "dot", "heart", "star", "ribbon"];
const random = (i: number, salt: number) => {
  const n = Math.sin((i + 1) * 78.233 + salt * 39.73) * 43758.5453;
  return n - Math.floor(n);
};
const particles = Array.from({ length: 144 }, (_, i) => {
  const shape = shapes[i % shapes.length];
  const colors = shape === "heart" ? heartColors : shape === "star" ? starColors : palette;
  const delay = i < 28 ? random(i, 2) * .45 : .35 + random(i, 2) * 2.8;
  const duration = Math.min(5.75 + random(i, 3) * 2.15, 8.85 - delay);
  const direction = random(i, 5) > .5 ? 1 : -1;
  const size = shape === "heart" || shape === "star" ? 13 + random(i, 7) * 10 : 6 + random(i, 7) * 9;
  const spin = direction * (shape === "heart" || shape === "star" ? 80 + random(i, 6) * 160 : 220 + random(i, 6) * 420);
  const flip = shape === "heart" || shape === "star" ? 35 + random(i, 12) * 50 : 360 + random(i, 12) * 360;
  return {
    shape,
    style: {
      "--left": `${random(i, 1) * 100}%`,
      "--delay": `${delay}s`,
      "--duration": `${duration}s`,
      "--wind": `${direction * (18 + random(i, 4) * 95)}px`,
      "--wind-early": `${direction * (18 + random(i, 4) * 95) * .18}px`,
      "--wind-mid": `${direction * (18 + random(i, 4) * 95) * .48}px`,
      "--wind-late": `${direction * (18 + random(i, 4) * 95) * .8}px`,
      "--sway": `${direction * (12 + random(i, 8) * 45)}px`,
      "--sway-opposite": `${-direction * (12 + random(i, 8) * 45)}px`,
      "--sway-duration": `${1.25 + random(i, 9) * 1.9}s`,
      "--sway-phase": `-${random(i, 10) * 3}s`,
      "--spin-start": `${(random(i, 11) - .5) * 120}deg`,
      "--spin": `${spin}deg`,
      "--spin-mid": `${spin * .42}deg`,
      "--spin-late": `${spin * .7}deg`,
      "--flip": `${flip}deg`,
      "--flip-mid": `${flip * .55}deg`,
      "--flip-late": `${flip * .15}deg`,
      "--size": `${size}px`,
      "--color": colors[Math.floor(random(i, 13) * colors.length)],
    } as CSSProperties
  };
});

export function useReadingDayCelebration() {
  const [event, setEvent] = useState<Celebration | null>(null);
  const sequence = useRef(0);
  const celebrated = useRef(new Set<string>());
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const celebrate = useCallback((day: number, prayer = false, completionKey?: string) => {
    if (!mounted.current || document.visibilityState === "hidden") return;
    if (completionKey && celebrated.current.has(completionKey)) return;
    if (completionKey) celebrated.current.add(completionKey);
    setEvent({ day, prayer, sequence: ++sequence.current });
  }, []);
  useEffect(() => {
    if (!event) return;
    const timeout = window.setTimeout(() => setEvent(null), CELEBRATION_MS);
    return () => window.clearTimeout(timeout);
  }, [event]);
  return { event, celebrate };
}
export function ReadingDayCelebration({ event }: { event: Celebration | null }) {
  if (!event || typeof document === "undefined") return null;
  return createPortal(
    <div key={event.sequence} className={styles.stage} role="status" aria-live="polite">
      <div className={styles.confetti} aria-hidden="true">
        {particles.map(({ shape, style }, i) => <span className={styles.particle} key={i} style={style}><span className={styles.sway}><span className={styles.piece} data-shape={shape} /></span></span>)}
      </div>
      <div className={styles.centre}>
        <div className={styles.medal} aria-hidden="true">
          <div className={styles.checkShadow}><div className={styles.check} /></div>
        </div>
        <div className={styles.message}>
          <strong>Day {event.day} Complete!</strong>
          <span>{event.prayer ? "Keep growing in prayer." : "Keep planting the Word."}</span>
        </div>
      </div>
    </div>, document.body
  );
}

"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import styles from "./reading-day-celebration.module.css";

type Celebration = { day: number; sequence: number; prayer: boolean };
const palette = ["#087c49", "#27bd76", "#065e39", "#d6a84a", "#ffdb83", "#f6eccb", "#83d4a7"];
const random = (i: number, salt: number) => {
  const n = Math.sin((i + 1) * 78.233 + salt * 39.73) * 43758.5453;
  return n - Math.floor(n);
};
const particles = Array.from({ length: 112 }, (_, i) => ({
  "--left": `${(i + random(i, 1)) / 112 * 100}%`,
  "--delay": `${random(i, 2) * 1.05}s`,
  "--duration": `${3.5 + random(i, 3) * .45}s`,
  "--drift": `${(random(i, 4) - .5) * 150}px`,
  "--spin": `${(random(i, 5) > .5 ? 1 : -1) * (360 + random(i, 6) * 720)}deg`,
  "--size": `${6 + random(i, 7) * 8}px`,
  "--color": palette[i % palette.length],
  "--shape": i % 5 === 0 ? "50%" : "2px",
} as CSSProperties));

export function useReadingDayCelebration() {
  const [event, setEvent] = useState<Celebration | null>(null);
  const sequence = useRef(0);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const celebrate = useCallback((day: number, prayer = false) => {
    if (mounted.current) setEvent({ day, prayer, sequence: ++sequence.current });
  }, []);
  useEffect(() => {
    if (!event) return;
    const timeout = window.setTimeout(() => setEvent(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [event]);
  return { event, celebrate };
}
export function ReadingDayCelebration({ event }: { event: Celebration | null }) {
  if (!event || typeof document === "undefined") return null;
  return createPortal(
    <div key={event.sequence} className={styles.stage} role="status" aria-live="polite">
      <div className={styles.confetti} aria-hidden="true">
        {particles.map((style, i) => <span className={styles.particle} key={i} style={style} />)}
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

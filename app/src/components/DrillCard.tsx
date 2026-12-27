// src/components/DrillCard.tsx
import { useEffect, useId, useRef, useState } from 'react';
import { watchReducedMotion } from '../lib/loop';
import { HOUSE, Spring, type SpringConfig } from '../lib/spring';
import { useLoop } from '../lib/useLoop';
import './drill-card.css';

export interface DrillCardProps {
  /** The drill's name: "Rondo 4v1". */
  name: string;
  /** How long it runs, in minutes. */
  minutes: number;
  /** What it trains: "Passing", "Finishing". */
  focus: string;
  /** Who it suits: "U10". */
  ageGroup?: string;
  /** One or two sentences on how it runs. */
  description: string;
  /** Short reminders for the coach while it runs. */
  coachingPoints?: string[];
  /** A video that shows the drill. Opens in a new tab. */
  videoUrl?: string;
  /** Starts open. */
  defaultOpen?: boolean;
  /** How the details open and close. Defaults to the house spring (170 / 20). */
  spring?: SpringConfig;
}

/** A drill from the library: the header is a disclosure button, and the details spring open below it. */
export function DrillCard({
  name,
  minutes,
  focus,
  ageGroup,
  description,
  coachingPoints = [],
  videoUrl,
  defaultOpen = false,
  spring = HOUSE,
}: DrillCardProps) {
  const root = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  const m = useRef({ open: new Spring(defaultOpen ? 1 : 0, spring, 0.001), still: false });

  const paint = () => {
    const el = root.current;
    const b = body.current;
    const i = inner.current;
    if (!el || !b || !i) return;
    const v = Math.max(0, m.current.open.value);
    el.style.setProperty('--dc-open', v.toFixed(3));
    b.style.height = `${(i.offsetHeight * v).toFixed(1)}px`;
    // Fully closed: out of the tab order and hidden from screen readers.
    b.style.visibility = v === 0 && m.current.open.target === 0 ? 'hidden' : 'visible';
  };

  const wake = useLoop(root, (dt) => {
    const s = m.current;
    if (s.still) s.open.jump();
    const moving = s.open.step(dt);
    paint();
    return moving;
  });

  useEffect(() => {
    m.current.open.config = spring;
  }, [spring]);

  useEffect(() => watchReducedMotion((r) => (m.current.still = r)), []);

  // First paint, and again when the content changes size (a new drill, a narrower screen).
  useEffect(() => {
    paint();
    const i = inner.current;
    if (!i || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(i);
    return () => ro.disconnect();
  }, []);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    m.current.open.target = next ? 1 : 0;
    wake();
  };

  return (
    <article ref={root} className="dc">
      <h3 className="dc__heading">
        <button type="button" className="dc__toggle" aria-expanded={open} aria-controls={bodyId} onClick={toggle}>
          <span className="dc__title">{name}</span>
          <span className="dc__meta">
            <span className="dc__chip">{minutes} min</span>
            <span className="dc__chip">{focus}</span>
            {ageGroup ? <span className="dc__chip">{ageGroup}</span> : null}
          </span>
          <span className="dc__chevron" aria-hidden="true" />
        </button>
      </h3>
      <div ref={body} id={bodyId} className="dc__body">
        <div ref={inner} className="dc__inner">
          <p className="dc__text">{description}</p>
          {coachingPoints.length > 0 ? (
            <ul className="dc__points" aria-label="Coaching points">
              {coachingPoints.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
          {videoUrl ? (
            <a className="dc__video" href={videoUrl} target="_blank" rel="noopener noreferrer">
              Watch the drill<span className="dc__sr"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

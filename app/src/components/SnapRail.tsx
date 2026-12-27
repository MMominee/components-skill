// src/components/SnapRail.tsx
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { watchReducedMotion } from '../lib/loop';
import { VelocityTracker } from '../lib/pointer';
import { nearestStop, project, rubberBand } from '../lib/snap';
import { HOUSE, Spring, type SpringConfig } from '../lib/spring';
import { useLoop } from '../lib/useLoop';
import './snap-rail.css';

export interface Slide {
  title: string;
  body: string;
}

export interface SnapRailProps {
  slides: Slide[];
  /** What the carousel is, for screen readers: "Case studies". */
  label: string;
  /** How the rail settles on a slide. Defaults to the house spring (170 / 20). */
  spring?: SpringConfig;
}

export function SnapRail({ slides, label, spring = HOUSE }: SnapRailProps) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const s = useRef({
    x: new Spring(0, HOUSE, 0.05),
    step: 0,
    drag: null as null | { id: number; startX: number; from: number; moved: boolean },
    velocity: new VelocityTracker(),
    still: false,
    index: 0,
  });

  const wake = useLoop(root, (dt) => {
    const st = s.current;
    const moving = st.drag ? true : st.x.step(dt);
    if (track.current) track.current.style.transform = `translate3d(${st.x.value.toFixed(2)}px, 0, 0)`;
    return moving;
  });

  const goTo = (i: number, velocity = 0) => {
    const st = s.current;
    const next = Math.max(0, Math.min(slides.length - 1, i));
    st.index = next;
    setIndex(next);
    st.x.target = -next * st.step;
    st.x.velocity = velocity;
    if (st.still) st.x.jump();
    wake();
  };

  useEffect(() => {
    s.current.x.config = spring;
  }, [spring]);

  useEffect(() => watchReducedMotion((r) => (s.current.still = r)), []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const first = el.children[0] as HTMLElement | undefined;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      s.current.step = first ? first.getBoundingClientRect().width + gap : 0;
      s.current.x.jump(-s.current.index * s.current.step);
      wake();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [wake]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const st = s.current;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      st.drag = { id: e.pointerId, startX: e.clientX, from: st.x.value, moved: false };
      st.velocity.reset();
      st.velocity.add(e.clientX);
      wake();
    };
    const move = (e: PointerEvent) => {
      const d = st.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 6) d.moved = true;
      const min = -(slides.length - 1) * st.step;
      st.x.value = rubberBand(d.from + dx, min, 0);
      st.x.velocity = 0;
      st.velocity.add(e.clientX);
    };
    const up = (e: PointerEvent) => {
      const d = st.drag;
      if (!d || d.id !== e.pointerId) return;
      st.drag = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      const v = st.velocity.get();
      goTo(nearestStop(project(st.x.value, v), st.step, slides.length), v);
      if (d.moved) {
        // A drag that ends over a link must not also click it.
        const swallow = (c: Event) => {
          c.stopPropagation();
          c.preventDefault();
        };
        el.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 0);
      }
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    // goTo reads only refs and setState, so it's safe to leave out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length, wake]);

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, number | undefined> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: slides.length - 1 };
    const to = keys[e.key];
    if (to === undefined) return;
    e.preventDefault();
    goTo(to);
  };

  return (
    <section ref={root} className="sr" aria-roledescription="carousel" aria-label={label}>
      <div className="sr__viewport" tabIndex={0} onKeyDown={onKey} aria-label={`${label}: use the arrow keys`}>
        <div ref={track} className="sr__track">
          {slides.map((slide, i) => (
            <article
              key={slide.title}
              className="sr__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              data-current={i === index || undefined}
            >
              <h3 className="sr__title">{slide.title}</h3>
              <p className="sr__body">{slide.body}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="sr__controls">
        <button type="button" className="sr__btn" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous slide">
          ←
        </button>
        <span className="sr__count" aria-live="polite">
          {index + 1} / {slides.length}
        </span>
        <button type="button" className="sr__btn" onClick={() => goTo(index + 1)} disabled={index === slides.length - 1} aria-label="Next slide">
          →
        </button>
      </div>
    </section>
  );
}

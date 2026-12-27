// Plays one scene: players and the ball move between steps on an SVG pitch.
// Play, pause, back and next; arrows show what happens next; reduced motion jumps between steps.
import { useEffect, useMemo, useRef, useState } from 'react';
import { watchReducedMotion } from '../../lib/loop';
import type { Goal, Point, Scene, Team } from './types';
import './pitch.css';

interface Frame {
  pos: Record<string, Point>;
  ball: Point | null;
  holder: string | null;
}

const HOLD_MS = 2200;
const MOVE_MS = 1100;

/** Fills in each step from the one before, so every step knows every position. */
export function resolveSteps(scene: Scene): Frame[] {
  const r = playerRadius(scene);
  const frames: Frame[] = [];
  let pos: Record<string, Point> = {};
  let ballSpec: string | Point | null = null;
  for (const s of scene.steps) {
    pos = { ...pos, ...(s.at ?? {}) };
    if (s.ball !== undefined) ballSpec = s.ball;
    let ball: Point | null = null;
    let holder: string | null = null;
    if (typeof ballSpec === 'string') {
      const p = pos[ballSpec];
      if (p) {
        ball = [p[0] + r * 0.95, p[1] + r * 0.55];
        holder = ballSpec;
      }
    } else if (ballSpec) ball = ballSpec;
    frames.push({ pos, ball, holder });
  }
  return frames;
}

export function playerRadius(scene: Scene): number {
  return Math.min(1.5, Math.max(0.55, Math.min(scene.area[0], scene.area[1]) * 0.04));
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const TEAM_CLASS: Record<Team, string> = { a: 'pz-a', b: 'pz-b', n: 'pz-n', k: 'pz-k', c: 'pz-c' };

export function PitchScene({ scene, autoPlay = false, initialStep = 0 }: { scene: Scene; autoPlay?: boolean; initialStep?: number }) {
  const frames = useMemo(() => resolveSteps(scene), [scene]);
  const r = playerRadius(scene);
  const [step, setStep] = useState(initialStep);
  const [t, setT] = useState(0); // 0..1, moving from step to step + 1
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const reduced = useRef(false);
  const raf = useRef(0);

  useEffect(() => watchReducedMotion((v) => (reduced.current = v)), []);

  // Restart when the scene changes.
  useEffect(() => {
    setStep(initialStep);
    setT(0);
    setPlaying(autoPlay);
  }, [scene, autoPlay, initialStep]);

  useEffect(() => {
    if (!playing) return;
    let phase: 'hold' | 'move' = t > 0 ? 'move' : 'hold';
    let start = performance.now() - (phase === 'move' ? t * MOVE_MS : 0) / speed;
    let current = step;
    const tick = (now: number) => {
      const elapsed = (now - start) * speed;
      if (phase === 'hold') {
        if (elapsed >= HOLD_MS) {
          if (current >= frames.length - 1) {
            setPlaying(false);
            return;
          }
          phase = 'move';
          start = now;
        }
      } else if (reduced.current || elapsed >= MOVE_MS) {
        current += 1;
        setStep(current);
        setT(0);
        phase = 'hold';
        start = now;
      } else {
        setT(elapsed / MOVE_MS);
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
    // The loop reads step and t only when it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed, frames]);

  const go = (i: number) => {
    setPlaying(false);
    setT(0);
    setStep(Math.max(0, Math.min(frames.length - 1, i)));
  };

  const a = frames[step];
  const b = frames[Math.min(step + 1, frames.length - 1)];
  const k = ease(t);
  const pos = (id: string): Point => lerp(a.pos[id] ?? b.pos[id] ?? [0, 0], b.pos[id] ?? a.pos[id] ?? [0, 0], k);
  const ball = a.ball && b.ball ? lerp(a.ball, b.ball, k) : t > 0.5 ? b.ball : a.ball;

  // Arrows preview the move to the next step while holding.
  const arrows: { from: Point; to: Point; kind: 'run' | 'pass' | 'dribble' }[] = [];
  if (t === 0 && step < frames.length - 1) {
    for (const p of scene.players) {
      const from = a.pos[p.id];
      const to = b.pos[p.id];
      if (from && to && dist(from, to) > r * 2) {
        arrows.push({ from, to, kind: a.holder === p.id && b.holder === p.id ? 'dribble' : 'run' });
      }
    }
    if (a.ball && b.ball && a.holder !== b.holder && dist(a.ball, b.ball) > r * 2) arrows.push({ from: a.ball, to: b.ball, kind: 'pass' });
  }

  const [w, h] = scene.area;
  const pad = Math.max(3, r * 2.5);
  const id = useMemo(() => `pz${Math.random().toString(36).slice(2, 8)}`, []);
  const atEnd = step === frames.length - 1;

  return (
    <figure className="pz">
      <svg
        className="pz__svg"
        viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
        role="img"
        aria-label={`${scene.title}. Step ${step + 1} of ${frames.length}: ${scene.steps[step].say}`}
      >
        <defs>
          {(['run', 'pass', 'dribble'] as const).map((kind) => (
            <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className={`pz-arrowhead pz-arrowhead--${kind}`} />
            </marker>
          ))}
        </defs>
        <rect className="pz-grass" x={-pad} y={-pad} width={w + pad * 2} height={h + pad * 2} rx={pad / 2} />
        <Markings scene={scene} />
        {scene.cones?.map((c, i) => (
          <polygon key={i} className="pz-cone" points={`${c[0]},${c[1] - r * 0.55} ${c[0] - r * 0.45},${c[1] + r * 0.35} ${c[0] + r * 0.45},${c[1] + r * 0.35}`} />
        ))}
        {scene.goals?.map((g, i) => <GoalShape key={i} goal={g} r={r} />)}
        {arrows.map((ar, i) => {
          const len = dist(ar.from, ar.to);
          const shorten = Math.min(r * 1.2, len / 3);
          const ux = (ar.to[0] - ar.from[0]) / len;
          const uy = (ar.to[1] - ar.from[1]) / len;
          return (
            <line
              key={i}
              className={`pz-arrow pz-arrow--${ar.kind}`}
              x1={ar.from[0] + ux * shorten}
              y1={ar.from[1] + uy * shorten}
              x2={ar.to[0] - ux * shorten}
              y2={ar.to[1] - uy * shorten}
              strokeWidth={r * 0.22}
              strokeDasharray={ar.kind === 'pass' ? `${r * 0.6} ${r * 0.45}` : ar.kind === 'dribble' ? `${r * 0.2} ${r * 0.35}` : undefined}
              markerEnd={`url(#${id}-${ar.kind})`}
            />
          );
        })}
        {scene.players.map((p) => {
          const [x, y] = pos(p.id);
          return (
            <g key={p.id} className={TEAM_CLASS[p.team]} transform={`translate(${x} ${y})`}>
              <circle r={r} className="pz-player" strokeWidth={r * 0.14} />
              {p.label && (
                <text className="pz-label" fontSize={r * (p.label.length > 2 ? 0.8 : 1.05)} dy={r * 0.36} textAnchor="middle">
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
        {ball && <circle className="pz-ball" cx={ball[0]} cy={ball[1]} r={r * 0.48} strokeWidth={r * 0.1} />}
      </svg>
      <figcaption className="pz__caption" aria-live="polite">
        <span className="pz__count">
          {step + 1}/{frames.length}
        </span>
        {scene.steps[step].say}
      </figcaption>
      <div className="pz__controls">
        <button type="button" className="pz-btn" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Back one step">
          ◀
        </button>
        <button
          type="button"
          className="pz-btn pz-btn--play"
          onClick={() => {
            if (atEnd) {
              setStep(0);
              setT(0);
            }
            setPlaying((v) => !v || atEnd);
          }}
        >
          {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
        </button>
        <button type="button" className="pz-btn" onClick={() => go(step + 1)} disabled={atEnd} aria-label="Forward one step">
          ▶
        </button>
        <div className="pz__dots" role="group" aria-label="Steps">
          {frames.map((_, i) => (
            <button key={i} type="button" className="pz-dot" aria-label={`Step ${i + 1}`} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} />
          ))}
        </div>
        <label className="pz__speed">
          <span>Speed</span>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
            <option value={0.5}>Slow</option>
            <option value={1}>Normal</option>
            <option value={1.6}>Fast</option>
          </select>
        </label>
      </div>
    </figure>
  );
}

function GoalShape({ goal: g, r }: { goal: Goal; r: number }) {
  const depth = Math.max(r * 0.9, g.w * 0.22);
  const half = g.w / 2;
  const vertical = g.faces === 'left' || g.faces === 'right';
  const back = g.faces === 'left' ? depth : g.faces === 'right' ? -depth : g.faces === 'up' ? depth : -depth;
  const d = vertical
    ? `M${g.x} ${g.y - half} L${g.x + back} ${g.y - half} L${g.x + back} ${g.y + half} L${g.x} ${g.y + half}`
    : `M${g.x - half} ${g.y} L${g.x - half} ${g.y + back} L${g.x + half} ${g.y + back} L${g.x + half} ${g.y}`;
  return <path className="pz-goal" d={d} strokeWidth={r * 0.18} />;
}

function Markings({ scene }: { scene: Scene }) {
  const [w, h] = scene.area;
  const pitch = scene.pitch ?? 'none';
  const sw = Math.max(0.15, Math.min(w, h) * 0.006);
  if (pitch === 'none') return <rect className="pz-line pz-line--faint" x={0} y={0} width={w} height={h} strokeWidth={sw} />;
  const cy = h / 2;
  const end = (x: number, dir: 1 | -1) => (
    <g>
      <rect className="pz-line" x={dir === 1 ? x - 16.5 : x} y={cy - 20} width={16.5} height={40} strokeWidth={sw} />
      <rect className="pz-line" x={dir === 1 ? x - 5.5 : x} y={cy - 9} width={5.5} height={18} strokeWidth={sw} />
      <circle className="pz-spot" cx={x - dir * 11} cy={cy} r={sw * 2} />
      <path className="pz-line" d={`M${x - dir * 16.5} ${cy - 8} A10 10 0 0 ${dir === 1 ? 0 : 1} ${x - dir * 16.5} ${cy + 8}`} strokeWidth={sw} />
    </g>
  );
  return (
    <g>
      <rect className="pz-line" x={0} y={0} width={w} height={h} strokeWidth={sw} />
      {pitch === 'half' && (
        <>
          <path className="pz-line" d={`M0 ${cy - 10} A10 10 0 0 1 0 ${cy + 10}`} strokeWidth={sw} />
          {end(w, 1)}
          <GoalShape goal={{ x: w, y: cy, w: 8, faces: 'left' }} r={1.4} />
        </>
      )}
      {pitch === 'full' && (
        <>
          <line className="pz-line" x1={w / 2} y1={0} x2={w / 2} y2={h} strokeWidth={sw} />
          <circle className="pz-line" cx={w / 2} cy={cy} r={10} strokeWidth={sw} />
          {end(w, 1)}
          {end(0, -1)}
          <GoalShape goal={{ x: w, y: cy, w: 8, faces: 'left' }} r={1.4} />
          <GoalShape goal={{ x: 0, y: cy, w: 8, faces: 'right' }} r={1.4} />
        </>
      )}
    </g>
  );
}

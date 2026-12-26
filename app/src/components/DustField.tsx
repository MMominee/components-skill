// src/components/DustField.tsx
import { useEffect, useRef } from 'react';
import { cssVar, fitCanvas } from '../lib/canvas2d';
import { watchReducedMotion } from '../lib/loop';
import { useLoop } from '../lib/useLoop';
import './dust-field.css';

export interface DustFieldProps {
  /** Particles per 10,000 square CSS pixels. */
  density?: number;
  className?: string;
}

export function DustField({ density = 11, className }: DustFieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    ctx: null as CanvasRenderingContext2D | null,
    w: 0,
    h: 0,
    n: 0,
    x: new Float32Array(0),
    y: new Float32Array(0),
    vx: new Float32Array(0),
    vy: new Float32Array(0),
    hx: new Float32Array(0),
    hy: new Float32Array(0),
    size: new Float32Array(0),
    px: -1e4,
    py: -1e4,
    color: '#cfd6df',
    still: false,
  });

  const wake = useLoop(canvas, (dt, time) => {
    const s = state.current;
    if (!s.ctx) return true;
    const reach = 110;
    let fastest = 0;
    for (let i = 0; i < s.n; i++) {
      const sway = s.still ? 0 : 6;
      const tx = s.hx[i] + Math.sin(time * 0.6 + s.hy[i] * 0.02) * sway;
      const ty = s.hy[i] + Math.cos(time * 0.5 + s.hx[i] * 0.02) * sway;
      let ax = (tx - s.x[i]) * 14;
      let ay = (ty - s.y[i]) * 14;
      const dx = s.x[i] - s.px;
      const dy = s.y[i] - s.py;
      const d2 = dx * dx + dy * dy;
      if (d2 < reach * reach && d2 > 0.01) {
        const push = (1 - Math.sqrt(d2) / reach) * 2600;
        const inv = 1 / Math.sqrt(d2);
        ax += dx * inv * push;
        ay += dy * inv * push;
      }
      s.vx[i] = (s.vx[i] + ax * dt) * Math.exp(-6 * dt);
      s.vy[i] = (s.vy[i] + ay * dt) * Math.exp(-6 * dt);
      s.x[i] += s.vx[i] * dt;
      s.y[i] += s.vy[i] * dt;
      fastest = Math.max(fastest, Math.abs(s.vx[i]) + Math.abs(s.vy[i]));
    }
    s.ctx.clearRect(0, 0, s.w, s.h);
    s.ctx.fillStyle = s.color;
    for (let i = 0; i < s.n; i++) s.ctx.fillRect(s.x[i], s.y[i], s.size[i], s.size[i]);
    // Ambient: always running on screen. Reduced motion: only until the pointer's wake settles.
    return !s.still || fastest > 0.5;
  });

  useEffect(() => watchReducedMotion((r) => (state.current.still = r)), []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const s = state.current;
    const seed = () => {
      const { ctx, width, height } = fitCanvas(el);
      s.ctx = ctx;
      s.w = width;
      s.h = height;
      s.color = cssVar(el, '--df-dot', '#cfd6df');
      s.n = Math.min(2400, Math.round(((width * height) / 10000) * density));
      for (const key of ['x', 'y', 'vx', 'vy', 'hx', 'hy', 'size'] as const) s[key] = new Float32Array(s.n);
      for (let i = 0; i < s.n; i++) {
        s.hx[i] = s.x[i] = Math.random() * width;
        s.hy[i] = s.y[i] = Math.random() * height;
        s.size[i] = Math.random() < 0.85 ? 1.2 : 2.2;
      }
      wake();
    };
    seed();
    const ro = new ResizeObserver(seed);
    ro.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      s.px = e.clientX - r.left;
      s.py = e.clientY - r.top;
      wake();
    };
    const leave = () => {
      s.px = s.py = -1e4;
      wake();
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      ro.disconnect();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [density, wake]);

  return <canvas ref={canvas} className={['df', className ?? ''].join(' ').trim()} aria-hidden="true" />;
}

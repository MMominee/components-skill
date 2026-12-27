// src/components/GooButton.tsx
import { useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { mountGL, readColor, type GLMount } from '../lib/gl';
import { watchReducedMotion } from '../lib/loop';
import { localPoint } from '../lib/pointer';
import { HOUSE, SNAPPY, Spring, type SpringConfig } from '../lib/spring';
import { useLoop } from '../lib/useLoop';
import './goo-button.css';

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 u_size;     // drawing buffer, device pixels
uniform vec2 u_pointer;  // 0-1 across the canvas, y down
uniform float u_hover;   // 0-1
uniform float u_press;   // 0-1
uniform vec3 u_fill;
uniform vec3 u_edge;
out vec4 color;

// Distance to a horizontal pill (a box whose corner radius is half its height).
float pill(vec2 p, vec2 halfSize) {
  float r = halfSize.y;
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// Smooth minimum: blends two shapes where they meet instead of cutting a crease.
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y);
  vec2 centre = u_size * 0.5;
  float bleed = u_size.y * 0.2;                 // the canvas is larger than the button by this much
  vec2 halfSize = centre - bleed;
  halfSize *= vec2(1.0 + 0.02 * u_press, 1.0 - 0.07 * u_press);   // squash on press
  float d = pill(px - centre, halfSize);
  vec2 drop = u_pointer * u_size;
  d = smin(d, length(px - drop) - u_size.y * 0.15 * u_hover, u_size.y * 0.22);
  float fill = 1.0 - smoothstep(-1.0, 1.0, d);
  float rim = 1.0 - smoothstep(0.0, 2.5, abs(d + 1.5));
  vec3 c = mix(u_fill, u_edge, rim * 0.55);
  c += 0.1 * u_hover * (1.0 - smoothstep(0.0, u_size.y * 1.4, length(px - drop)));
  color = vec4(c * fill, fill);                // premultiplied
}`;

export interface GooButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** How the fill follows the pointer and fades on hover. Defaults to the house spring (170 / 20). */
  spring?: SpringConfig;
}

export function GooButton({ children, className, spring = HOUSE, ...rest }: GooButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gl = useRef<GLMount | null>(null);
  const [flat, setFlat] = useState(false);
  const m = useRef({
    px: new Spring(0.5, HOUSE, 0.0005),
    py: new Spring(0.5, HOUSE, 0.0005),
    hover: new Spring(0, HOUSE, 0.001),
    press: new Spring(0, SNAPPY, 0.001),
    still: false,
  });

  const wake = useLoop(button, (dt) => {
    const s = m.current;
    const springs = [s.px, s.py, s.hover, s.press];
    if (s.still) springs.forEach((sp) => sp.jump());
    const moving = springs.map((sp) => sp.step(dt)).some(Boolean);
    gl.current?.render(0);
    return moving;
  });

  useEffect(() => {
    const s = m.current;
    s.px.config = s.py.config = s.hover.config = spring;
  }, [spring]);

  useEffect(() => watchReducedMotion((r) => (m.current.still = r)), []);

  useEffect(() => {
    const el = canvas.current;
    const host = button.current;
    if (!el || !host) return;
    const mount = mountGL(
      el,
      (t) => {
        const prog = t.program(FRAGMENT);
        const fill = readColor(host, '--gb-fill', [0.55, 0.95, 0.9]);
        const edge = readColor(host, '--gb-edge', [1, 1, 1]);
        return {
          render(_time, w, h) {
            const s = m.current;
            t.gl.clearColor(0, 0, 0, 0);
            t.gl.clear(t.gl.COLOR_BUFFER_BIT);
            prog.use();
            t.gl.uniform2f(prog.uniform('u_size'), w, h);
            t.gl.uniform2f(prog.uniform('u_pointer'), s.px.value, s.py.value);
            t.gl.uniform1f(prog.uniform('u_hover'), s.hover.value);
            t.gl.uniform1f(prog.uniform('u_press'), s.press.value);
            t.gl.uniform3f(prog.uniform('u_fill'), ...fill);
            t.gl.uniform3f(prog.uniform('u_edge'), ...edge);
            t.draw();
          },
        };
      },
      { onRestore: () => wake() },
    );
    if (!mount) {
      setFlat(true);
      return;
    }
    gl.current = mount;
    const ro = new ResizeObserver(() => {
      mount.resize();
      wake();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      mount.stop();
      gl.current = null;
    };
  }, [wake]);

  useEffect(() => {
    const host = button.current;
    const el = canvas.current;
    if (!host || !el) return;
    const s = m.current;
    const move = (e: PointerEvent) => {
      const p = localPoint(el, e);
      s.px.target = p.x;
      s.py.target = p.y;
      s.hover.target = e.pointerType === 'mouse' ? 1 : 0.6;
      wake();
    };
    const leave = () => {
      s.px.target = s.py.target = 0.5;
      s.hover.target = 0;
      s.press.target = 0;
      wake();
    };
    const down = () => {
      s.press.target = 1;
      wake();
    };
    const up = () => {
      s.press.target = 0;
      wake();
    };
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    host.addEventListener('pointerdown', down);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', leave);
    return () => {
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', leave);
    };
  }, [wake]);

  return (
    <button ref={button} className={['gb', flat ? 'gb--flat' : '', className ?? ''].join(' ').trim()} {...rest}>
      <canvas ref={canvas} className="gb__gl" aria-hidden="true" />
      <span className="gb__label">{children}</span>
    </button>
  );
}

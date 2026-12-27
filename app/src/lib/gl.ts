// src/lib/gl.ts
export interface Program {
  use(): void;
  uniform(name: string): WebGLUniformLocation | null;
}

export interface GLTools {
  gl: WebGL2RenderingContext;
  /** Compiles a fragment shader against the full-screen triangle. Throws with numbered lines on error. */
  program(fragment: string): Program;
  /** Draws the full-screen triangle with the current program. */
  draw(): void;
}

export interface Scene {
  render(time: number, width: number, height: number): void;
}

export interface GLMount {
  render(time: number): void;
  resize(): void;
  stop(): void;
}

const VERTEX = `#version 300 es
void main() {
  // One triangle that covers the viewport, built from the vertex index alone.
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

function numbered(src: string, log: string) {
  return `${log}\n${src.split('\n').map((line, i) => `${String(i + 1).padStart(3)}| ${line}`).join('\n')}`;
}

function compile(gl: WebGL2RenderingContext, fragment: string): Program {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(numbered(src, gl.getShaderInfoLog(s) ?? 'shader failed to compile'));
    }
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getProgramInfoLog(p) ?? 'program failed to link');
  }
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    use: () => gl.useProgram(p),
    uniform: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
      return cache.get(name) ?? null;
    },
  };
}

/**
 * Mounts a scene on a canvas. build() runs now and again after every context restore, so it must
 * create everything the scene needs (programs, textures) from scratch. Returns null without WebGL2:
 * the component should then show its CSS fallback.
 */
export function mountGL(
  canvas: HTMLCanvasElement,
  build: (tools: GLTools) => Scene,
  { maxDpr = 2, onRestore }: { maxDpr?: number; onRestore?: () => void } = {},
): GLMount | null {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const tools: GLTools = { gl, program: (fs) => compile(gl, fs), draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3) };
  let scene: Scene | null = build(tools);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };
  const lost = (e: Event) => {
    e.preventDefault(); // without this the browser never offers the context back
    scene = null;
  };
  const restored = () => {
    scene = build(tools);
    resize();
    onRestore?.();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  resize();

  return {
    render(time) {
      if (scene && !gl.isContextLost()) scene.render(time, canvas.width, canvas.height);
    },
    resize,
    stop() {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      scene = null;
    },
  };
}

/** Reads a CSS colour (hex or rgb) from a custom property as 0–1 floats, or the fallback if unset. */
export function readColor(el: Element, name: string, fallback: [number, number, number]): [number, number, number] {
  const probe = document.createElement('span');
  probe.style.display = 'none';
  probe.style.color = `var(${name}, transparent)`;
  el.appendChild(probe);
  const parts = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number);
  probe.remove();
  if (!parts || parts.length < 3 || parts[3] === 0) return fallback;
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

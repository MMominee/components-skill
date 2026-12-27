import { useEffect, useRef, useState } from 'react';

// Every component and helper source file, as text, so the playground can hand over working code.
const SOURCES = import.meta.glob(['./components/*.{tsx,css}', './lib/*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** The component's file, its stylesheet and every helper it needs, in the order to paste them. */
export function collectFiles(component: string): string[] {
  const order: string[] = [];
  const visit = (path: string) => {
    if (order.includes(path) || !(path in SOURCES)) return;
    order.push(path);
    const dir = path.slice(0, path.lastIndexOf('/'));
    for (const m of Array.from(SOURCES[path].matchAll(/from '(\.{1,2}\/[^']+)'|import '(\.\/[^']+\.css)'/g))) {
      visit(resolve(dir, m[1] ?? m[2]));
    }
  };
  visit(`./components/${component}.tsx`);
  return order;
}

function resolve(dir: string, spec: string): string {
  const parts = dir.split('/');
  for (const piece of spec.split('/')) {
    if (piece === '..') parts.pop();
    else if (piece !== '.') parts.push(piece);
  }
  const path = parts.join('/');
  return /\.(tsx?|css)$/.test(path) ? path : [`${path}.ts`, `${path}.tsx`].find((p) => p in SOURCES) ?? `${path}.ts`;
}

export function bundleSource(component: string, usage: string): string {
  const files = collectFiles(component);
  const head = [
    `// ${component}: ${files.length} files. Save each one at the path in its header, inside your src/ folder.`,
    `// Usage, with the settings you picked in the playground:`,
    `//   ${usage}`,
  ].join('\n');
  // Each file already starts with a path comment, such as // src/lib/spring.ts
  return [head, ...files.map((f) => SOURCES[f].trimEnd())].join('\n\n');
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page without clipboard permission.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

export function CopyCodeButton({ component, usage }: { component: string; usage: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(bundleSource(component, usage));
    setState(ok ? 'done' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };

  return (
    <div className="pg-copy">
      <span className="pg-copy__name">{component}</span>
      <button type="button" className="pg-chip" onClick={onClick}>
        {state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy code'}
      </button>
      <span className="pg-copy__status" role="status" aria-live="polite">
        {state === 'done' ? `${component} code copied` : state === 'failed' ? 'Your browser blocked copying' : ''}
      </span>
    </div>
  );
}

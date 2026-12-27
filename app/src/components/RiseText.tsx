// src/components/RiseText.tsx
import { useEffect, useRef, type CSSProperties } from 'react';
import './rise-text.css';

export interface RiseTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  /** Milliseconds between letters. The whole line still finishes within about a second. */
  stagger?: number;
}

/** Splits into graphemes, so emoji and accented letters stay whole. */
const graphemes = (s: string) =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((g) => g.segment)
    : Array.from(s);

export function RiseText({ text, as: Tag = 'h2', className, stagger = 22 }: RiseTextProps) {
  const root = useRef<HTMLElement | null>(null);
  const letters = graphemes(text.replace(/\s+/g, '')).length;
  const step = Math.min(stagger, 900 / Math.max(1, letters));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('rt--in');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let i = 0;
  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        root.current = el;
      }}
      className={['rt', className ?? ''].join(' ').trim()} style={{ '--rt-step': `${step}ms` } as CSSProperties}>
      <span className="rt__read">{text}</span>
      <span aria-hidden="true">
        {text.split(/(\s+)/).map((word, w) =>
          /^\s+$/.test(word) ? (
            ' '
          ) : (
            <span key={w} className="rt__word">
              {graphemes(word).map((g) => (
                <span key={i} className="rt__char" style={{ '--i': i++ } as CSSProperties}>
                  {g}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}

// src/components/AttendanceToggle.tsx
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { watchReducedMotion } from '../lib/loop';
import { HOUSE, Spring, type SpringConfig } from '../lib/spring';
import { useLoop } from '../lib/useLoop';
import './attendance-toggle.css';

export type AttendanceStatus = 'present' | 'late' | 'absent';

const OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'late', label: 'Late' },
  { value: 'absent', label: 'Absent' },
];

export interface AttendanceToggleProps {
  /** The player's first name. */
  name: string;
  /** Jersey number, shown beside the name. */
  number?: number;
  /** The current status, when the parent keeps it. Leave out to let the toggle keep its own. */
  value?: AttendanceStatus;
  /** The starting status when the toggle keeps its own. */
  defaultValue?: AttendanceStatus;
  onChange?: (status: AttendanceStatus) => void;
  /** How the marker slides between choices. Defaults to the house spring (170 / 20). */
  spring?: SpringConfig;
}

/**
 * Present, late or absent for one player: a radio group whose marker springs to the choice.
 * Arrow keys move the choice, as in any radio group; Tab moves on to the next player.
 */
export function AttendanceToggle({ name, number, value, defaultValue = 'present', onChange, spring = HOUSE }: AttendanceToggleProps) {
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [own, setOwn] = useState<AttendanceStatus>(defaultValue);
  const status = value ?? own;
  const index = OPTIONS.findIndex((o) => o.value === status);
  const m = useRef({ x: new Spring(index, spring, 0.002), still: false });

  const wake = useLoop(root, (dt) => {
    const s = m.current;
    if (s.still) s.x.jump();
    const moving = s.x.step(dt);
    root.current?.style.setProperty('--at-x', s.x.value.toFixed(3));
    return moving;
  });

  useEffect(() => {
    m.current.x.config = spring;
  }, [spring]);

  useEffect(() => watchReducedMotion((r) => (m.current.still = r)), []);

  // Follow the status, whether it changed here or in the parent.
  useEffect(() => {
    m.current.x.target = index;
    root.current?.style.setProperty('--at-x', m.current.x.value.toFixed(3));
    wake();
  }, [index, wake]);

  const choose = (i: number, focus = false) => {
    const next = OPTIONS[(i + OPTIONS.length) % OPTIONS.length];
    if (value === undefined) setOwn(next.value);
    onChange?.(next.value);
    if (focus) buttons.current[OPTIONS.indexOf(next)]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (e.key in keys) {
      e.preventDefault();
      choose(index + keys[e.key], true);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      choose(e.key === 'Home' ? 0 : OPTIONS.length - 1, true);
    }
  };

  return (
    <div ref={root} className="at" data-status={status}>
      <span className="at__player">
        {number !== undefined ? (
          <span className="at__number" aria-hidden="true">
            {number}
          </span>
        ) : null}
        <span className="at__name">{name}</span>
      </span>
      <div className="at__track" role="radiogroup" aria-label={`${name}${number !== undefined ? `, number ${number}` : ''}: attendance`} onKeyDown={onKeyDown}>
        <span className="at__thumb" aria-hidden="true" />
        {OPTIONS.map((o, i) => (
          <button
            key={o.value}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === index}
            tabIndex={i === index ? 0 : -1}
            className="at__option"
            onClick={() => choose(i)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

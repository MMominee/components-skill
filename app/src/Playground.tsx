import { useEffect, useMemo, useState } from 'react';
import { AttendanceToggle, type AttendanceStatus } from './components/AttendanceToggle';
import { DrillCard } from './components/DrillCard';
import { DustField } from './components/DustField';
import { GooButton } from './components/GooButton';
import { RiseText } from './components/RiseText';
import { SnapRail } from './components/SnapRail';
import { TiltCard } from './components/TiltCard';
import { setReducedMotionOverride } from './lib/loop';
import { HOUSE, SNAPPY, SOFT, WOBBLY, dampingRatio, type SpringConfig } from './lib/spring';
import { CopyCodeButton } from './CopyCodeButton';

const SLIDES = [
  { title: 'Harbour light', body: 'A ferry timetable that redraws its route as the tide turns.' },
  { title: 'Night market', body: 'Ninety-one stalls, mapped by what is still open at 1 a.m.' },
  { title: 'Field notes', body: 'A botanist’s sketchbook, scanned page by page in 2026.' },
  { title: 'Quiet hours', body: 'A library’s busiest seats, measured every fifteen minutes.' },
  { title: 'Last orders', body: 'Thirty-seven pubs, one map, and the walk between them.' },
];

const PRESETS: { name: string; config: SpringConfig }[] = [
  { name: 'House', config: HOUSE },
  { name: 'Snappy', config: SNAPPY },
  { name: 'Soft', config: SOFT },
  { name: 'Wobbly', config: WOBBLY },
];

const ROSTER = [
  { name: 'Ava', number: 4 },
  { name: 'Leo', number: 7 },
  { name: 'Maya', number: 9 },
  { name: 'Sam', number: 12 },
];

const DRILL = {
  name: 'Rondo 4v1',
  minutes: 12,
  focus: 'Passing',
  ageGroup: 'U10',
  description: 'Four players keep the ball in a 10 by 10 yard square while one defender tries to win it. Swap the defender after a win or every 60 seconds.',
  coachingPoints: ['Open your body to see two passing options', 'Pass to the far foot', 'Move after every pass'],
};

const HEADLINE = 'Components that answer when you touch them';

function describe(ratio: number) {
  if (ratio < 0.5) return 'bouncy';
  if (ratio < 0.85) return 'one small overshoot';
  if (ratio <= 1.05) return 'settles without overshoot';
  return 'slow, creeps in';
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: SliderProps) {
  return (
    <label className="pg-slider">
      <span className="pg-slider__head">
        <span>{label}</span>
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Playground() {
  const [stiffness, setStiffness] = useState(HOUSE.stiffness);
  const [damping, setDamping] = useState(HOUSE.damping);
  const [maxTilt, setMaxTilt] = useState(10);
  const [density, setDensity] = useState(11);
  const [stagger, setStagger] = useState(22);
  const [replay, setReplay] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(ROSTER.map((p) => [p.name, 'present' as AttendanceStatus])),
  );
  const counts = (['present', 'late', 'absent'] as const).map((k) => Object.values(attendance).filter((v) => v === k).length);

  const spring = useMemo<SpringConfig>(() => ({ stiffness, damping }), [stiffness, damping]);
  const ratio = dampingRatio(spring);
  const springProp = `spring={{ stiffness: ${stiffness}, damping: ${damping} }}`;

  useEffect(() => {
    setReducedMotionOverride(reduced ? true : null);
  }, [reduced]);

  const applyPreset = (c: SpringConfig) => {
    setStiffness(c.stiffness);
    setDamping(c.damping);
  };

  return (
    <div className="demo">
      <header className="demo__head">
        <p className="demo__eyebrow">Components playground</p>
        <div data-component="rise-text">
          <RiseText key={`${replay}-${stagger}`} as="h1" text={HEADLINE} stagger={stagger} />
        </div>
        <div className="demo__under">
          <CopyCodeButton component="RiseText" usage={`<RiseText as="h1" text="${HEADLINE}" stagger={${stagger}} />`} />
        </div>
      </header>

      <section className="pg-panel" aria-label="Playground controls">
        <div className="pg-panel__group">
          <h2 className="pg-panel__title">Spring</h2>
          <p className="pg-panel__note">Used by the tilt card, the button and the carousel.</p>
          <div className="pg-row" role="group" aria-label="Spring presets">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                className="pg-chip"
                aria-pressed={p.config.stiffness === stiffness && p.config.damping === damping}
                onClick={() => applyPreset(p.config)}
              >
                {p.name}
              </button>
            ))}
          </div>
          <Slider label="Stiffness" value={stiffness} min={40} max={500} step={5} onChange={setStiffness} />
          <Slider label="Damping" value={damping} min={4} max={60} onChange={setDamping} />
          <p className="pg-panel__readout">
            Damping ratio {ratio.toFixed(2)}: {describe(ratio)}
          </p>
        </div>

        <div className="pg-panel__group">
          <h2 className="pg-panel__title">Components</h2>
          <Slider label="Tilt card: max tilt" value={maxTilt} min={0} max={25} unit="°" onChange={setMaxTilt} />
          <Slider label="Dust field: density" value={density} min={2} max={30} onChange={setDensity} />
          <Slider label="Headline: letter delay" value={stagger} min={5} max={60} unit=" ms" onChange={setStagger} />
          <div className="pg-row">
            <button type="button" className="pg-chip" onClick={() => setReplay((n) => n + 1)}>
              Replay headline
            </button>
            <label className="pg-toggle">
              <input type="checkbox" checked={reduced} onChange={(e) => setReduced(e.target.checked)} />
              <span>Reduced motion</span>
            </label>
          </div>
        </div>
      </section>

      <section className="demo__grid">
        <div className="demo__cell">
          <div data-component="tilt-card">
            <TiltCard maxTilt={maxTilt} spring={spring}>
              <p className="demo__label">Tilt card</p>
              <h2 className="demo__title">Springs, not transitions</h2>
              <p className="demo__copy">Follows the pointer on a mouse, presses on touch, sleeps when it settles.</p>
              <button type="button" className="demo__link">
                Read the notes
              </button>
            </TiltCard>
          </div>
          <div className="demo__under">
            <CopyCodeButton component="TiltCard" usage={`<TiltCard maxTilt={${maxTilt}} ${springProp}>…</TiltCard>`} />
          </div>
        </div>

        <div className="demo__cell">
          <div className="demo__cell--center" data-component="goo-button">
            <GooButton type="button" spring={spring}>
              Start a project
            </GooButton>
          </div>
          <div className="demo__under">
            <CopyCodeButton component="GooButton" usage={`<GooButton type="button" ${springProp}>Start a project</GooButton>`} />
          </div>
        </div>

        <div className="demo__cell demo__cell--wide">
          <div data-component="snap-rail">
            <SnapRail label="Case studies" slides={SLIDES} spring={spring} />
          </div>
          <div className="demo__under">
            <CopyCodeButton component="SnapRail" usage={`<SnapRail label="Case studies" slides={slides} ${springProp} />`} />
          </div>
        </div>

        <div className="demo__cell demo__cell--wide">
          <div className="demo__cell--field" data-component="dust-field">
            <DustField density={density} />
          </div>
          <div className="demo__under">
            <CopyCodeButton component="DustField" usage={`<DustField density={${density}} />`} />
          </div>
        </div>
      </section>

      <section className="pg-section" aria-labelledby="pg-soccer">
        <h2 id="pg-soccer" className="pg-section__title">
          Soccer planner
        </h2>
        <p className="pg-section__note">Built for the soccer practice planner. They use the same spring as the components above.</p>
        <div className="demo__grid">
          <div className="demo__cell">
            <div data-component="drill-card">
              <DrillCard {...DRILL} spring={spring} />
            </div>
            <div className="demo__under">
              <CopyCodeButton
                component="DrillCard"
                usage={`<DrillCard name="Rondo 4v1" minutes={12} focus="Passing" ageGroup="U10" description="…" coachingPoints={[…]} ${springProp} />`}
              />
            </div>
          </div>

          <div className="demo__cell">
            <div className="pg-roster" data-component="attendance-toggle">
              {ROSTER.map((p) => (
                <AttendanceToggle
                  key={p.name}
                  name={p.name}
                  number={p.number}
                  value={attendance[p.name]}
                  onChange={(v) => setAttendance((a) => ({ ...a, [p.name]: v }))}
                  spring={spring}
                />
              ))}
              <p className="pg-roster__count" aria-live="polite">
                {counts[0]} present, {counts[1]} late, {counts[2]} absent
              </p>
            </div>
            <div className="demo__under">
              <CopyCodeButton
                component="AttendanceToggle"
                usage={`<AttendanceToggle name="Ava" number={4} value={status} onChange={setStatus} ${springProp} />`}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { DrillCard } from '../../components/DrillCard';
import { DRILLS, PHASES, PHASE_LABEL, TOPICS, filterDrills, plansUsing, type Drill, type DrillFilter, type Phase } from '../data/drills';
import { SCENES } from '../anim/scenes';
import { href } from '../router';

export function drillDescription(d: Drill): string {
  const players = d.minPlayers === d.maxPlayers ? `${d.minPlayers} players` : `${d.minPlayers} to ${d.maxPlayers} players`;
  const gear = d.equipment.length ? ` Equipment: ${d.equipment.join(', ')}.` : '';
  return `${d.setup} (${PHASE_LABEL[d.phase]}, ${players}.)${gear}`;
}

export function Drills() {
  const [f, setF] = useState<DrillFilter>({ text: '', phase: '', topic: '', players: null });
  const found = useMemo(() => filterDrills(DRILLS, f), [f]);

  return (
    <div className="site-page">
      <p className="site-eyebrow">Drill library</p>
      <h1>Drills</h1>
      <p className="site-lede">Every drill used in our practice plans. Tap one to see how it runs, or open it to watch it move and see where it shows up in a match.</p>

      <form className="site-filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <label>
          <span>Search</span>
          <input type="search" value={f.text} placeholder="rondo, crossing…" onChange={(e) => setF({ ...f, text: e.target.value })} />
        </label>
        <label>
          <span>Part of practice</span>
          <select value={f.phase} onChange={(e) => setF({ ...f, phase: e.target.value as Phase | '' })}>
            <option value="">Any</option>
            {PHASES.map((p) => (
              <option key={p} value={p}>
                {PHASE_LABEL[p]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Topic</span>
          <select value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })}>
            <option value="">Any</option>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Players</span>
          <input
            type="number"
            min={1}
            max={30}
            inputMode="numeric"
            value={f.players ?? ''}
            placeholder="Any"
            onChange={(e) => setF({ ...f, players: e.target.value ? Number(e.target.value) : null })}
          />
        </label>
      </form>

      <p className="site-muted" aria-live="polite">
        {found.length} of {DRILLS.length} drills
      </p>
      <div className="site-list">
        {found.map((d) => {
          const used = plansUsing(d.id);
          return (
            <div key={d.id}>
              <DrillCard
                name={d.name}
                minutes={d.minutes}
                focus={d.topic}
                ageGroup={d.ageGroup || undefined}
                description={drillDescription(d)}
                coachingPoints={d.coachingPoints}
                videoUrl={d.videoUrl || undefined}
              />
              <p className="site-used">
                <a href={href('drills', d.id)}>{SCENES[d.id] ? 'Watch the animation and see it in a match' : 'Open the drill'}</a>
              </p>
              {used.length > 0 && (
                <p className="site-used">
                  Used in:{' '}
                  {used.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && ', '}
                      <a href={href('plans', p.id)}>{p.topic}</a>
                    </span>
                  ))}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

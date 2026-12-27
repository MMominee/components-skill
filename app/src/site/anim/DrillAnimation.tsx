import { useState } from 'react';
import { PitchScene } from './PitchScene';
import type { DrillScenes } from './types';

/** The drill and its "In a match" scene, with a switch between them. */
export function DrillAnimation({ scenes }: { scenes: DrillScenes }) {
  const [view, setView] = useState<'drill' | 'match'>('drill');
  const scene = view === 'drill' ? scenes.drill : scenes.match;
  return (
    <section className="pz-wrap" aria-label="Animated diagram">
      <div className="site-row">
        <div className="site-seg" role="group" aria-label="Which animation">
          <button type="button" aria-pressed={view === 'drill'} onClick={() => setView('drill')}>
            The drill
          </button>
          <button type="button" aria-pressed={view === 'match'} onClick={() => setView('match')}>
            In a match
          </button>
        </div>
        <span className="site-muted">{scene.title}</span>
      </div>
      <PitchScene scene={scene} />
      {view === 'match' ? (
        <p className="pz-link">
          <strong>Why it matters:</strong> {scenes.link}
        </p>
      ) : (
        <p className="pz-link">
          Press Play, or step through with the arrows. Then switch to <button type="button" className="pz-inline" onClick={() => setView('match')}>In a match</button> to see
          where this shows up on Saturday.
        </p>
      )}
      <ul className="pz-legend" aria-label="Key">
        <li>
          <i style={{ background: '#3ddc84' }} /> Our team
        </li>
        <li>
          <i style={{ background: '#ff5d5d' }} /> Opponents or defenders
        </li>
        {(scene.players.some((p) => p.team === 'n')) && (
          <li>
            <i style={{ background: '#ffd23f' }} /> Neutral
          </li>
        )}
        {(scene.players.some((p) => p.team === 'k')) && (
          <li>
            <i style={{ background: '#b388ff' }} /> Keeper
          </li>
        )}
        {(scene.players.some((p) => p.team === 'c')) && (
          <li>
            <i style={{ background: '#e8ecf1' }} /> Coach
          </li>
        )}
        <li>
          <i className="pz-l-line" style={{ borderColor: '#ffd23f', borderTopStyle: 'dashed' }} /> Pass
        </li>
        <li>
          <i className="pz-l-line" style={{ borderColor: 'rgba(255, 255, 255, 0.85)' }} /> Run
        </li>
        <li>
          <i className="pz-l-line" style={{ borderColor: '#9fe8ff', borderTopStyle: 'dotted' }} /> Dribble
        </li>
      </ul>
    </section>
  );
}

import { useState, type FormEvent } from 'react';
import { store } from '../../store';
import type { Player } from '../../store/types';
import type { TabProps } from '../TeamArea';

export function RosterTab({ viewer, data, act }: TabProps) {
  const coach = viewer.role === 'coach';
  const [editing, setEditing] = useState<Player | null>(null);
  const players = [...data.players].sort((a, b) => Number(b.active) - Number(a.active) || (a.jersey ?? 999) - (b.jersey ?? 999));

  return (
    <section>
      <p className="site-muted">First names and jersey numbers only. {coach ? 'Families see active players.' : ''}</p>
      {coach && <PlayerForm key={editing?.id ?? 'new'} player={editing} onDone={() => setEditing(null)} act={act} />}
      <ul className="site-roster">
        {players
          .filter((p) => coach || p.active)
          .map((p) => (
            <li key={p.id} data-active={p.active} data-mine={viewer.playerIds.includes(p.id)}>
              <span className="site-num">{p.jersey ?? '–'}</span>
              <span>{p.firstName}</span>
              {!p.active && <span className="site-muted">inactive</span>}
              {coach && (
                <button type="button" className="site-chip site-chip--quiet" onClick={() => setEditing(p)}>
                  Edit
                </button>
              )}
            </li>
          ))}
      </ul>
    </section>
  );
}

function PlayerForm({ player, onDone, act }: { player: Player | null; onDone: () => void; act: TabProps['act'] }) {
  const [firstName, setFirstName] = useState(player?.firstName ?? '');
  const [jersey, setJersey] = useState(player?.jersey != null ? String(player.jersey) : '');
  const [active, setActive] = useState(player?.active ?? true);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const name = firstName.trim().split(/\s+/)[0];
    if (!name) return;
    const ok = await act(() => store.savePlayer({ id: player?.id, firstName: name, jersey: jersey ? Number(jersey) : null, active }));
    if (ok) {
      setFirstName('');
      setJersey('');
      setActive(true);
      onDone();
    }
  };

  return (
    <form className="site-panel site-form" onSubmit={submit}>
      <h2>{player ? `Edit ${player.firstName}` : 'Add a player'}</h2>
      <div className="site-grid">
        <label>
          <span>First name</span>
          <input required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </label>
        <label>
          <span>Jersey</span>
          <input type="number" min={0} max={99} inputMode="numeric" value={jersey} onChange={(e) => setJersey(e.target.value)} />
        </label>
        <label className="site-check">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Active this season</span>
        </label>
      </div>
      <div className="site-row">
        <button type="submit" className="site-button site-button--primary">
          {player ? 'Save' : 'Add player'}
        </button>
        {player && (
          <button type="button" className="site-button" onClick={onDone}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

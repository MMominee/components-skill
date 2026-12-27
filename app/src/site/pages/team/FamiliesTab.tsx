import { useState, type FormEvent } from 'react';
import { store } from '../../store';
import type { Member, Role } from '../../store/types';
import type { TabProps } from '../TeamArea';

export function FamiliesTab({ viewer, data, act }: TabProps) {
  const [editing, setEditing] = useState<Member | null>(null);
  const nameOf = (id: string) => data.players.find((p) => p.id === id)?.firstName ?? '?';

  return (
    <section>
      <p className="site-muted">
        Only you see this list. Anyone whose email is here can sign in with a link sent to that email; everyone else sees nothing. A parent with two
        players gets both ticked; two parents of one player each get their own row.
      </p>
      <MemberForm key={editing?.email ?? 'new'} member={editing} players={data.players} onDone={() => setEditing(null)} act={act} />
      <ul className="site-members">
        {data.members.map((m) => (
          <li key={m.email}>
            <span className="site-members__email">{m.email}</span>
            <span className="site-muted">{m.role === 'coach' ? 'Coach' : m.playerIds.map(nameOf).join(', ') || 'No player ticked'}</span>
            <button type="button" className="site-chip site-chip--quiet" onClick={() => setEditing(m)}>
              Edit
            </button>
            {m.email !== viewer.email && (
              <button
                type="button"
                className="site-chip site-chip--quiet"
                onClick={() => window.confirm(`Remove ${m.email}? They won't be able to sign in.`) && void act(() => store.deleteMember(m.email))}
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MemberForm({ member, players, onDone, act }: { member: Member | null; players: TabProps['data']['players']; onDone: () => void; act: TabProps['act'] }) {
  const [email, setEmail] = useState(member?.email ?? '');
  const [role, setRole] = useState<Role>(member?.role ?? 'family');
  const [ids, setIds] = useState<string[]>(member?.playerIds ?? []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await act(() => store.saveMember({ email, role, playerIds: role === 'family' ? ids : [] }));
    if (ok) {
      setEmail('');
      setRole('family');
      setIds([]);
      onDone();
    }
  };

  return (
    <form className="site-panel site-form" onSubmit={submit}>
      <h2>{member ? `Edit ${member.email}` : 'Add a family'}</h2>
      <div className="site-grid">
        <label>
          <span>Email</span>
          <input type="email" required readOnly={!!member} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <span>Role</span>
          <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="family">Family</option>
            <option value="coach">Coach (can change everything)</option>
          </select>
        </label>
      </div>
      {role === 'family' && (
        <fieldset className="site-fieldset">
          <legend>Their player</legend>
          {players
            .filter((p) => p.active)
            .map((p) => (
              <label key={p.id} className="site-check">
                <input type="checkbox" checked={ids.includes(p.id)} onChange={(e) => setIds(e.target.checked ? [...ids, p.id] : ids.filter((x) => x !== p.id))} />
                <span>
                  {p.firstName}
                  {p.jersey != null ? ` #${p.jersey}` : ''}
                </span>
              </label>
            ))}
        </fieldset>
      )}
      <div className="site-row">
        <button type="submit" className="site-button site-button--primary">
          {member ? 'Save' : 'Add'}
        </button>
        {member && (
          <button type="button" className="site-button" onClick={onDone}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

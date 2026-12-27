import { useState } from 'react';
import { AttendanceToggle } from '../../../components/AttendanceToggle';
import { store } from '../../store';
import { formatWhen, isPast } from '../../util';
import type { TabProps } from '../TeamArea';

export function AttendanceTab({ viewer, data, act }: TabProps) {
  const coach = viewer.role === 'coach';
  // Events that have started and weren't canceled, newest first.
  const held = data.events
    .filter((e) => !e.canceled && new Date(e.startsAt).getTime() <= Date.now() + 2 * 60 * 60 * 1000)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const [eventId, setEventId] = useState(held[0]?.id ?? '');
  const active = data.players.filter((p) => p.active);
  const event = held.find((e) => e.id === eventId);
  const marked = data.attendance.filter((a) => a.eventId === eventId);
  const statusOf = (pid: string) => marked.find((a) => a.playerId === pid)?.status;
  const counted = held.filter((e) => isPast(e) || data.attendance.some((a) => a.eventId === e.id));

  const summary = (pid: string) => {
    const rows = data.attendance.filter((a) => a.playerId === pid && counted.some((e) => e.id === a.eventId));
    const came = rows.filter((r) => r.status !== 'absent').length;
    const late = rows.filter((r) => r.status === 'late').length;
    return { came, late, total: rows.length };
  };

  if (!coach) {
    const mine = data.players.filter((p) => viewer.playerIds.includes(p.id));
    return (
      <section>
        {mine.map((p) => {
          const s = summary(p.id);
          return (
            <div key={p.id} className="site-panel">
              <h2>{p.firstName}</h2>
              <p>{s.total ? `Came to ${s.came} of ${s.total} sessions the coach recorded${s.late ? `, late to ${s.late}` : ''}.` : 'No attendance recorded yet.'}</p>
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <section>
      {held.length === 0 ? (
        <p className="site-muted">Attendance opens when the first practice or game starts.</p>
      ) : (
        <>
          <label className="site-form">
            <span>Session</span>
            <select value={eventId} onChange={(e) => setEventId(e.target.value)}>
              {held.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} · {formatWhen(e)}
                </option>
              ))}
            </select>
          </label>
          {event && (
            <div className="pg-roster">
              {active.map((p) => (
                <AttendanceToggle
                  key={`${eventId}-${p.id}`}
                  name={p.firstName}
                  number={p.jersey ?? undefined}
                  value={statusOf(p.id) ?? 'present'}
                  onChange={(s) => void act(() => store.setAttendance(eventId, p.id, s))}
                />
              ))}
              <p className="pg-roster__count" aria-live="polite">
                {marked.length < active.length
                  ? `${active.length - marked.length} not marked yet (they show as present until you tap)`
                  : `${marked.filter((m) => m.status === 'present').length} present, ${marked.filter((m) => m.status === 'late').length} late, ${marked.filter((m) => m.status === 'absent').length} absent`}
              </p>
              {marked.length < active.length && (
                <button
                  type="button"
                  className="site-chip"
                  onClick={() => void act(async () => {
                    for (const p of active) if (!statusOf(p.id)) await store.setAttendance(eventId, p.id, 'present');
                  })}
                >
                  Mark the rest present
                </button>
              )}
            </div>
          )}
        </>
      )}

      <h2 className="site-h2">Season so far</h2>
      <table className="site-table">
        <thead>
          <tr>
            <th scope="col">Player</th>
            <th scope="col">Came</th>
            <th scope="col">Late</th>
          </tr>
        </thead>
        <tbody>
          {active.map((p) => {
            const s = summary(p.id);
            return (
              <tr key={p.id}>
                <th scope="row">{p.firstName}</th>
                <td>{s.total ? `${s.came} of ${s.total}` : '–'}</td>
                <td>{s.late || '–'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

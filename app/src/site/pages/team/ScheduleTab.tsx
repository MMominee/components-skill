import { useState, type FormEvent } from 'react';
import { PLANS } from '../../data/plans';
import { href } from '../../router';
import { store } from '../../store';
import type { EventKind, RsvpStatus, TeamEvent } from '../../store/types';
import { TEAM } from '../../team';
import { buildIcs, download, formatWhen, fromLocalInput, isPast, toLocalInput } from '../../util';
import type { TabProps } from '../TeamArea';

const KIND_LABEL: Record<EventKind, string> = { practice: 'Practice', game: 'Game', event: 'Team event' };
const RSVP_LABEL: Record<RsvpStatus, string> = { going: 'Going', maybe: 'Maybe', no: 'Not going' };

export function ScheduleTab({ viewer, data, act }: TabProps) {
  const [showPast, setShowPast] = useState(false);
  const [editing, setEditing] = useState<TeamEvent | 'new' | null>(null);
  const coach = viewer.role === 'coach';
  const sorted = [...data.events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const list = showPast ? sorted.filter(isPast).reverse() : sorted.filter((e) => !isPast(e));

  return (
    <section>
      <div className="site-row">
        <div className="site-seg" role="group" aria-label="Which events">
          <button type="button" aria-pressed={!showPast} onClick={() => setShowPast(false)}>
            Coming up
          </button>
          <button type="button" aria-pressed={showPast} onClick={() => setShowPast(true)}>
            Past
          </button>
        </div>
        <button
          type="button"
          className="site-chip"
          onClick={() => download(`${TEAM.name.replace(/\s+/g, '-').toLowerCase()}-schedule.ics`, buildIcs(sorted.filter((e) => !isPast(e)), TEAM.name), 'text/calendar')}
        >
          Add all to my calendar
        </button>
        {coach && (
          <button type="button" className="site-button site-button--primary" onClick={() => setEditing('new')}>
            Add event
          </button>
        )}
      </div>

      {editing && <EventForm event={editing === 'new' ? null : editing} onDone={() => setEditing(null)} act={act} />}

      {list.length === 0 && <p className="site-muted">{showPast ? 'No past events yet.' : 'Nothing on the schedule yet.'}</p>}
      <div className="site-list">
        {list.map((e) => (
          <EventCard key={e.id} event={e} {...{ viewer, data, act }} onEdit={() => setEditing(e)} />
        ))}
      </div>
    </section>
  );
}

function EventCard({ event: e, viewer, data, act, onEdit }: TabProps & { event: TeamEvent; onEdit: () => void }) {
  const coach = viewer.role === 'coach';
  const active = data.players.filter((p) => p.active);
  const rsvps = data.rsvps.filter((r) => r.eventId === e.id);
  const count = (s: RsvpStatus) => rsvps.filter((r) => r.status === s).length;
  const noReply = active.filter((p) => !rsvps.some((r) => r.playerId === p.id)).length;
  const mine = data.players.filter((p) => viewer.playerIds.includes(p.id));
  const snacks = data.snacks.filter((s) => s.eventId === e.id);
  const plan = PLANS.find((p) => p.id === e.planId);
  const nameOf = (id: string | null) => data.players.find((p) => p.id === id)?.firstName ?? '';
  const [newSnack, setNewSnack] = useState('');

  return (
    <article className="site-event" data-kind={e.kind} data-canceled={e.canceled}>
      <header className="site-event__head">
        <span className="site-event__kind">{KIND_LABEL[e.kind]}</span>
        <h2>
          {e.canceled && <span className="site-canceled">Canceled: </span>}
          {e.title}
        </h2>
        <p className="site-event__when">{formatWhen(e)}</p>
      </header>
      <dl className="site-facts">
        {e.arrival && (
          <>
            <dt>Arrive by</dt>
            <dd>{e.arrival}</dd>
          </>
        )}
        {e.location && (
          <>
            <dt>Where</dt>
            <dd>{e.location}</dd>
          </>
        )}
        {e.uniform && (
          <>
            <dt>Uniform</dt>
            <dd>{e.uniform}</dd>
          </>
        )}
        {plan && (
          <>
            <dt>Plan</dt>
            <dd>
              <a href={href('plans', plan.id)}>{plan.topic}</a>
            </dd>
          </>
        )}
      </dl>
      {e.notes && <p className="site-event__notes">{e.notes}</p>}

      {!e.canceled && (
        <div className="site-event__rsvp">
          {mine.map((p) => {
            const current = rsvps.find((r) => r.playerId === p.id)?.status;
            return (
              <div key={p.id} className="site-row">
                <span>{p.firstName}:</span>
                <div className="site-seg" role="group" aria-label={`RSVP for ${p.firstName}`}>
                  {(['going', 'maybe', 'no'] as RsvpStatus[]).map((s) => (
                    <button key={s} type="button" aria-pressed={current === s} data-rsvp={s} onClick={() => void act(() => store.setRsvp(e.id, p.id, s))}>
                      {RSVP_LABEL[s]}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          <p className="site-muted">
            {count('going')} going · {count('maybe')} maybe · {count('no')} not going · {noReply} no reply
          </p>
          {coach && (
            <details className="site-details">
              <summary>Who's coming</summary>
              <ul className="site-rsvp-list">
                {active.map((p) => {
                  const s = rsvps.find((r) => r.playerId === p.id)?.status;
                  return (
                    <li key={p.id} data-rsvp={s ?? 'none'}>
                      <span>
                        {p.jersey != null && <span className="site-num">#{p.jersey}</span>} {p.firstName}
                      </span>
                      <span>{s ? RSVP_LABEL[s] : 'No reply'}</span>
                      <select
                        aria-label={`Set RSVP for ${p.firstName}`}
                        value={s ?? ''}
                        onChange={(ev) => ev.target.value && void act(() => store.setRsvp(e.id, p.id, ev.target.value as RsvpStatus))}
                      >
                        <option value="">Set…</option>
                        <option value="going">Going</option>
                        <option value="maybe">Maybe</option>
                        <option value="no">Not going</option>
                      </select>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
        </div>
      )}

      {(snacks.length > 0 || coach) && !e.canceled && (
        <div className="site-snacks">
          <h3>Snacks and help</h3>
          <ul>
            {snacks.map((s) => {
              const mineClaim = s.playerId != null && viewer.playerIds.includes(s.playerId);
              return (
                <li key={s.id}>
                  <span>{s.item}</span>
                  <span className="site-muted">{s.playerId ? `${nameOf(s.playerId)}'s family` : 'Open'}</span>
                  {!s.playerId && mine.length > 0 && (
                    <button type="button" className="site-chip" onClick={() => void act(() => store.claimSnack(s.id, mine[0].id))}>
                      We'll bring it
                    </button>
                  )}
                  {s.playerId && (mineClaim || coach) && (
                    <button type="button" className="site-chip" onClick={() => void act(() => store.claimSnack(s.id, null))}>
                      Release
                    </button>
                  )}
                  {coach && (
                    <button type="button" className="site-chip site-chip--quiet" aria-label={`Remove ${s.item}`} onClick={() => void act(() => store.deleteSnack(s.id))}>
                      Remove
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          {coach && (
            <form
              className="site-inline-form"
              onSubmit={(ev) => {
                ev.preventDefault();
                if (newSnack.trim()) void act(() => store.addSnack(e.id, newSnack.trim())).then((ok) => ok && setNewSnack(''));
              }}
            >
              <input aria-label="New snack or job" placeholder="Orange slices, drinks, setup…" value={newSnack} onChange={(ev) => setNewSnack(ev.target.value)} />
              <button type="submit" className="site-chip">
                Add slot
              </button>
            </form>
          )}
        </div>
      )}

      <footer className="site-row site-event__foot">
        <button type="button" className="site-chip site-chip--quiet" onClick={() => download(`${e.title.replace(/\W+/g, '-').toLowerCase()}.ics`, buildIcs([e], TEAM.name), 'text/calendar')}>
          Add to calendar
        </button>
        {coach && (
          <>
            <button type="button" className="site-chip site-chip--quiet" onClick={onEdit}>
              Edit
            </button>
            <button type="button" className="site-chip site-chip--quiet" onClick={() => void act(() => store.saveEvent({ ...e, canceled: !e.canceled }))}>
              {e.canceled ? 'Restore' : 'Cancel event'}
            </button>
            <button
              type="button"
              className="site-chip site-chip--quiet"
              onClick={() => window.confirm(`Delete "${e.title}" and its RSVPs for good?`) && void act(() => store.deleteEvent(e.id))}
            >
              Delete
            </button>
          </>
        )}
      </footer>
    </article>
  );
}

function EventForm({ event, onDone, act }: { event: TeamEvent | null; onDone: () => void; act: TabProps['act'] }) {
  const [kind, setKind] = useState<EventKind>(event?.kind ?? 'practice');
  const [title, setTitle] = useState(event?.title ?? 'Practice');
  const [start, setStart] = useState(toLocalInput(event?.startsAt ?? null));
  const [end, setEnd] = useState(toLocalInput(event?.endsAt ?? null));
  const [arrival, setArrival] = useState(event?.arrival ?? '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [uniform, setUniform] = useState(event?.uniform ?? '');
  const [notes, setNotes] = useState(event?.notes ?? '');
  const [planId, setPlanId] = useState(event?.planId ?? '');

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    const startsAt = fromLocalInput(start);
    if (!startsAt) return;
    const ok = await act(() =>
      store.saveEvent({
        id: event?.id,
        kind,
        title: title.trim() || 'Practice',
        startsAt,
        endsAt: fromLocalInput(end),
        arrival: arrival.trim(),
        location: location.trim(),
        uniform: uniform.trim(),
        notes: notes.trim(),
        canceled: event?.canceled ?? false,
        planId: kind === 'practice' ? planId : '',
      }),
    );
    if (ok) onDone();
  };

  return (
    <form className="site-panel site-form" onSubmit={submit}>
      <h2>{event ? 'Edit event' : 'New event'}</h2>
      <div className="site-grid">
        <label>
          <span>Type</span>
          <select
            value={kind}
            onChange={(e) => {
              const k = e.target.value as EventKind;
              setKind(k);
              if (!event && (title === 'Practice' || title === 'Game vs. ' || title === '')) setTitle(k === 'practice' ? 'Practice' : k === 'game' ? 'Game vs. ' : '');
            }}
          >
            <option value="practice">Practice</option>
            <option value="game">Game</option>
            <option value="event">Team event</option>
          </select>
        </label>
        <label>
          <span>Title</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label>
          <span>Starts</span>
          <input type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          <span>Ends</span>
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <label>
          <span>Arrive by</span>
          <input placeholder="8:30 AM" value={arrival} onChange={(e) => setArrival(e.target.value)} />
        </label>
        <label>
          <span>Where</span>
          <input value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>
        <label>
          <span>Uniform</span>
          <input placeholder="Home, away, red…" value={uniform} onChange={(e) => setUniform(e.target.value)} />
        </label>
        {kind === 'practice' && (
          <label>
            <span>Practice plan</span>
            <select value={planId} onChange={(e) => setPlanId(e.target.value)}>
              <option value="">None</option>
              {PLANS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.topic}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label>
        <span>Notes for families</span>
        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <div className="site-row">
        <button type="submit" className="site-button site-button--primary">
          Save
        </button>
        <button type="button" className="site-button" onClick={onDone}>
          Close
        </button>
      </div>
    </form>
  );
}

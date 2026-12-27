import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { href } from '../router';
import { store } from '../store';
import { SAMPLE_COACH, SAMPLE_FAMILY, resetSample } from '../store/sample';
import type { SignInState, TeamData, Viewer } from '../store/types';
import { TEAM } from '../team';
import { AttendanceTab } from './team/AttendanceTab';
import { FamiliesTab } from './team/FamiliesTab';
import { NewsTab } from './team/NewsTab';
import { RosterTab } from './team/RosterTab';
import { ScheduleTab } from './team/ScheduleTab';

export interface TabProps {
  viewer: Viewer;
  data: TeamData;
  /** Runs a change, then reloads. Shows the error if the change fails. */
  act: (fn: () => Promise<void>) => Promise<boolean>;
}

const TABS: { id: string; label: string; coachOnly?: boolean }[] = [
  { id: 'schedule', label: 'Schedule' },
  { id: 'news', label: 'News' },
  { id: 'roster', label: 'Roster' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'families', label: 'Families', coachOnly: true },
];

export function TeamArea({ tab = 'schedule' }: { tab?: string }) {
  const [auth, setAuth] = useState<SignInState | null>(null);
  const [data, setData] = useState<TeamData | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const s = await store.state();
      setAuth(s);
      setData(s.kind === 'signed-in' ? await store.load(s.viewer) : null);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    void refresh();
    return store.onChange(() => void refresh());
  }, [refresh]);

  const act = useCallback(
    async (fn: () => Promise<void>) => {
      try {
        await fn();
        await refresh();
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
        return false;
      }
    },
    [refresh],
  );

  return (
    <div className="site-page">
      <p className="site-eyebrow">Families and players</p>
      <h1>{TEAM.name} team area</h1>
      {store.mode === 'sample' && <SampleBanner />}
      {error && (
        <p className="site-error" role="alert">
          {error}
        </p>
      )}
      {auth === null && <p className="site-muted">Loading…</p>}
      {auth?.kind === 'signed-out' && <SignIn />}
      {auth?.kind === 'not-on-team' && (
        <section className="site-panel">
          <h2>This email isn't on the team list yet</h2>
          <p>
            You're signed in as <strong>{auth.email}</strong>. Ask {TEAM.coach} to add this email, then open this page again.
          </p>
          <button type="button" className="site-button" onClick={() => void store.signOut()}>
            Sign out
          </button>
        </section>
      )}
      {auth?.kind === 'signed-in' && data && (
        <>
          <div className="site-row site-signed">
            <span className="site-muted">
              Signed in as {auth.viewer.email} ({auth.viewer.role === 'coach' ? 'coach' : 'family'})
            </span>
            <button type="button" className="site-chip" onClick={() => void store.signOut()}>
              Sign out
            </button>
          </div>
          <nav className="site-tabs" aria-label="Team area">
            {TABS.filter((t) => !t.coachOnly || auth.viewer.role === 'coach').map((t) => (
              <a key={t.id} href={href('team', t.id)} aria-current={tab === t.id ? 'page' : undefined}>
                {t.label}
              </a>
            ))}
          </nav>
          {tab === 'news' && <NewsTab viewer={auth.viewer} data={data} act={act} />}
          {tab === 'roster' && <RosterTab viewer={auth.viewer} data={data} act={act} />}
          {tab === 'attendance' && <AttendanceTab viewer={auth.viewer} data={data} act={act} />}
          {tab === 'families' && auth.viewer.role === 'coach' && <FamiliesTab viewer={auth.viewer} data={data} act={act} />}
          {!['news', 'roster', 'attendance', 'families'].includes(tab) && <ScheduleTab viewer={auth.viewer} data={data} act={act} />}
        </>
      )}
    </div>
  );
}

function SampleBanner() {
  return (
    <section className="site-sample" aria-label="Sample mode">
      <p>
        <strong>Sample team.</strong> The real team area isn't connected yet, so this runs on made-up players and a made-up schedule that stay in
        this browser. Try it as the coach or as a family.
      </p>
      <div className="site-row">
        <button type="button" className="site-chip" onClick={() => void store.signIn(SAMPLE_COACH)}>
          Try as coach
        </button>
        <button type="button" className="site-chip" onClick={() => void store.signIn(SAMPLE_FAMILY)}>
          Try as family
        </button>
        <button
          type="button"
          className="site-chip"
          onClick={() => {
            resetSample();
            void store.signOut();
          }}
        >
          Reset sample data
        </button>
      </div>
    </section>
  );
}

function SignIn() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (store.mode === 'sample') return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await store.signIn(email);
      setSent(true);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <section className="site-panel">
        <h2>Check your email</h2>
        <p>
          We sent a sign-in link to <strong>{email}</strong>. Open it on this device. It works once and expires after an hour.
        </p>
        <button type="button" className="site-chip" onClick={() => setSent(false)}>
          Use another email
        </button>
      </section>
    );
  }

  return (
    <section className="site-panel">
      <h2>Sign in</h2>
      <p>Enter the email the coach has for your family. We'll email you a link; there's no password.</p>
      <form className="site-form" onSubmit={submit}>
        <label>
          <span>Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <button type="submit" className="site-button site-button--primary" disabled={busy}>
          {busy ? 'Sending…' : 'Email me a link'}
        </button>
      </form>
      {err && (
        <p className="site-error" role="alert">
          {err}
        </p>
      )}
    </section>
  );
}

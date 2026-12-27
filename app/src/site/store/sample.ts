// The sample store: made-up players and a made-up schedule, kept in this browser only.
// It lets anyone try the team area before the real Supabase project exists.
// Every name here is invented. Nothing is sent anywhere.
import type { Member, SignInState, TeamData, TeamEvent, TeamStore, Viewer } from './types';

const KEY = 'team-site-sample-v1';
const SESSION_KEY = 'team-site-sample-viewer';
export const SAMPLE_COACH = 'coach@example.com';
export const SAMPLE_FAMILY = 'family@example.com';

const FIRST_NAMES = ['Ava', 'Leo', 'Maya', 'Sam', 'Nora', 'Eli', 'Zoe', 'Kai', 'Lily', 'Owen', 'Ruby', 'Max', 'Isla', 'Theo'];

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function at(daysFromNow: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function nextWeekday(day: number): number {
  // Days from today to the next given weekday (0 = Sunday), never today.
  const today = new Date().getDay();
  return ((day - today + 7) % 7) || 7;
}

function seed(): TeamData {
  const players = FIRST_NAMES.map((firstName, i) => ({ id: `p${i + 1}`, firstName, jersey: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 17][i], active: true }));
  const events: TeamEvent[] = [];
  const blank = { endsAt: null, arrival: '', uniform: '', notes: '', canceled: false, planId: '' };
  const tue = nextWeekday(2);
  const thu = nextWeekday(4);
  const sat = nextWeekday(6);
  const planIds = ['passing-receiving', 'beat-a-defender', 'defend-together', 'finishing', 'keep-the-ball', 'passing-receiving'];
  for (let w = 0; w < 3; w++) {
    events.push({ ...blank, id: `e-tue-${w}`, kind: 'practice', title: 'Practice', startsAt: at(tue + 7 * w, 18), endsAt: at(tue + 7 * w, 19, 30), location: 'Practice field (sample)', planId: planIds[w * 2] });
    events.push({ ...blank, id: `e-thu-${w}`, kind: 'practice', title: 'Practice', startsAt: at(thu + 7 * w, 18), endsAt: at(thu + 7 * w, 19, 30), location: 'Practice field (sample)', planId: planIds[w * 2 + 1] });
    events.push({ ...blank, id: `e-sat-${w}`, kind: 'game', title: `Game vs. Sample FC ${w + 1}`, startsAt: at(sat + 7 * w, 9, 30), endsAt: at(sat + 7 * w, 10, 45), arrival: '8:45 AM', location: 'Game field (sample)', uniform: w % 2 ? 'Away' : 'Home' });
  }
  events.push({ ...blank, id: 'e-party', kind: 'event', title: 'Team pizza night', startsAt: at(sat + 14, 17), endsAt: at(sat + 14, 19), location: 'To be announced', notes: 'Siblings welcome.' });
  events.push({ ...blank, id: 'e-past', kind: 'practice', title: 'Practice', startsAt: at(-2, 18), endsAt: at(-2, 19, 30), location: 'Practice field (sample)', planId: 'keep-the-ball' });

  const attendance = players.map((p, i) => ({ eventId: 'e-past', playerId: p.id, status: (i === 3 ? 'absent' : i === 7 ? 'late' : 'present') as 'present' | 'late' | 'absent' }));
  const rsvps = players.slice(0, 9).map((p, i) => ({ eventId: 'e-sat-0', playerId: p.id, status: (i === 2 ? 'no' : i === 5 ? 'maybe' : 'going') as 'going' | 'maybe' | 'no' }));
  const snacks = [0, 1, 2].flatMap((w) => [
    { id: uid(), eventId: `e-sat-${w}`, item: 'Orange slices', playerId: w === 0 ? 'p2' : null },
    { id: uid(), eventId: `e-sat-${w}`, item: 'Water and drinks', playerId: null },
  ]);
  const announcements = [
    { id: uid(), title: 'Welcome to the season', body: 'Practices are Tuesdays and Thursdays. Please RSVP for every game so we know who is playing.', createdAt: at(-3, 20) },
    { id: uid(), title: 'Bring both jerseys', body: 'Bring home and away jerseys to every game until the schedule is final.', createdAt: at(-1, 19) },
  ];
  const members: Member[] = [
    { email: SAMPLE_COACH, role: 'coach', playerIds: [] },
    { email: SAMPLE_FAMILY, role: 'family', playerIds: ['p1'] },
  ];
  return { events, players, rsvps, attendance, announcements, snacks, members };
}

function read(): TeamData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as TeamData;
  } catch {
    // Broken sample data: start again.
  }
  const fresh = seed();
  write(fresh);
  return fresh;
}

function write(d: TeamData) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

export function resetSample() {
  localStorage.removeItem(KEY);
}

export function createSampleStore(): TeamStore {
  const listeners = new Set<() => void>();
  const changed = () => listeners.forEach((cb) => cb());
  const update = async (fn: (d: TeamData) => void) => {
    const d = read();
    fn(d);
    write(d);
  };

  return {
    mode: 'sample',
    async state(): Promise<SignInState> {
      const email = sessionStorage.getItem(SESSION_KEY);
      if (!email) return { kind: 'signed-out' };
      const m = read().members.find((x) => x.email === email);
      if (!m) return { kind: 'not-on-team', email };
      return { kind: 'signed-in', viewer: { email: m.email, role: m.role, playerIds: m.playerIds } };
    },
    async signIn(email) {
      sessionStorage.setItem(SESSION_KEY, email.trim().toLowerCase());
      changed();
    },
    async signOut() {
      sessionStorage.removeItem(SESSION_KEY);
      changed();
    },
    onChange(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    async load(viewer: Viewer) {
      const d = read();
      if (viewer.role === 'coach') return d;
      // Families see everything but the member list, and only their own player's attendance.
      return { ...d, members: [], attendance: d.attendance.filter((a) => viewer.playerIds.includes(a.playerId)) };
    },
    saveEvent: (e) =>
      update((d) => {
        if (e.id) d.events = d.events.map((x) => (x.id === e.id ? { ...x, ...e, id: x.id } : x));
        else d.events.push({ ...e, id: uid() });
      }),
    deleteEvent: (id) =>
      update((d) => {
        d.events = d.events.filter((x) => x.id !== id);
        d.rsvps = d.rsvps.filter((x) => x.eventId !== id);
        d.attendance = d.attendance.filter((x) => x.eventId !== id);
        d.snacks = d.snacks.filter((x) => x.eventId !== id);
      }),
    setRsvp: (eventId, playerId, status) =>
      update((d) => {
        d.rsvps = [...d.rsvps.filter((x) => !(x.eventId === eventId && x.playerId === playerId)), { eventId, playerId, status }];
      }),
    setAttendance: (eventId, playerId, status) =>
      update((d) => {
        d.attendance = [...d.attendance.filter((x) => !(x.eventId === eventId && x.playerId === playerId)), { eventId, playerId, status }];
      }),
    savePlayer: (p) =>
      update((d) => {
        if (p.id) d.players = d.players.map((x) => (x.id === p.id ? { ...x, ...p, id: x.id } : x));
        else d.players.push({ ...p, id: uid() });
      }),
    postAnnouncement: (title, body) =>
      update((d) => {
        d.announcements.unshift({ id: uid(), title, body, createdAt: new Date().toISOString() });
      }),
    deleteAnnouncement: (id) =>
      update((d) => {
        d.announcements = d.announcements.filter((x) => x.id !== id);
      }),
    addSnack: (eventId, item) =>
      update((d) => {
        d.snacks.push({ id: uid(), eventId, item, playerId: null });
      }),
    claimSnack: (slotId, playerId) =>
      update((d) => {
        d.snacks = d.snacks.map((x) => (x.id === slotId ? { ...x, playerId } : x));
      }),
    deleteSnack: (id) =>
      update((d) => {
        d.snacks = d.snacks.filter((x) => x.id !== id);
      }),
    saveMember: (m) =>
      update((d) => {
        const email = m.email.trim().toLowerCase();
        d.members = [...d.members.filter((x) => x.email !== email), { ...m, email }];
      }),
    deleteMember: (email) =>
      update((d) => {
        d.members = d.members.filter((x) => x.email !== email);
      }),
  };
}

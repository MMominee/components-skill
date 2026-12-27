// The live store: the team's real data in Supabase, behind email-link sign-in.
// Who can read and change what is enforced by the database itself (see supabase/schema.sql),
// so the public key in the website can't be used to read the team's data without signing in.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Member, SignInState, TeamData, TeamEvent, TeamStore, Viewer } from './types';

interface EventRow {
  id: string;
  kind: TeamEvent['kind'];
  title: string;
  starts_at: string;
  ends_at: string | null;
  arrival: string | null;
  location: string | null;
  uniform: string | null;
  notes: string | null;
  canceled: boolean;
  plan_id: string | null;
}

function fromEventRow(r: EventRow): TeamEvent {
  return {
    id: r.id,
    kind: r.kind,
    title: r.title,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    arrival: r.arrival ?? '',
    location: r.location ?? '',
    uniform: r.uniform ?? '',
    notes: r.notes ?? '',
    canceled: r.canceled,
    planId: r.plan_id ?? '',
  };
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function createSupabaseStore(url: string, anonKey: string): TeamStore {
  const db: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: true, detectSessionInUrl: true, flowType: 'implicit' },
  });

  return {
    mode: 'live',
    async state(): Promise<SignInState> {
      const { data } = await db.auth.getSession();
      const email = data.session?.user.email?.toLowerCase();
      if (!email) return { kind: 'signed-out' };
      const me = check(await db.from('members').select('email, role').eq('email', email).maybeSingle()) as { email: string; role: Member['role'] } | null;
      if (!me) return { kind: 'not-on-team', email };
      const links = check(await db.from('member_players').select('player_id').eq('email', email)) as { player_id: string }[];
      return { kind: 'signed-in', viewer: { email, role: me.role, playerIds: links.map((l) => l.player_id) } };
    },
    async signIn(email) {
      // The link brings them back to this page. Its address must be listed in
      // Supabase > Authentication > URL Configuration (see supabase/SETUP.md).
      const redirect = `${window.location.origin}${window.location.pathname}#/team`;
      check(await db.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { emailRedirectTo: redirect } }));
    },
    async signOut() {
      await db.auth.signOut();
    },
    onChange(cb) {
      const { data } = db.auth.onAuthStateChange(() => cb());
      return () => data.subscription.unsubscribe();
    },
    async load(viewer: Viewer): Promise<TeamData> {
      const [events, players, rsvps, attendance, announcements, snacks] = await Promise.all([
        db.from('events').select('*').order('starts_at'),
        db.from('players').select('id, first_name, jersey, active').order('jersey', { nullsFirst: false }),
        db.from('rsvps').select('event_id, player_id, status'),
        db.from('attendance').select('event_id, player_id, status'),
        db.from('announcements').select('id, title, body, created_at').order('created_at', { ascending: false }),
        db.from('snack_slots').select('id, event_id, item, player_id').order('created_at'),
      ]);
      let members: Member[] = [];
      if (viewer.role === 'coach') {
        const rows = check(await db.from('members').select('email, role, member_players(player_id)').order('email')) as {
          email: string;
          role: Member['role'];
          member_players: { player_id: string }[];
        }[];
        members = rows.map((r) => ({ email: r.email, role: r.role, playerIds: r.member_players.map((x) => x.player_id) }));
      }
      return {
        events: (check(events) as EventRow[]).map(fromEventRow),
        players: (check(players) as { id: string; first_name: string; jersey: number | null; active: boolean }[]).map((p) => ({
          id: p.id,
          firstName: p.first_name,
          jersey: p.jersey,
          active: p.active,
        })),
        rsvps: (check(rsvps) as { event_id: string; player_id: string; status: TeamData['rsvps'][number]['status'] }[]).map((r) => ({
          eventId: r.event_id,
          playerId: r.player_id,
          status: r.status,
        })),
        attendance: (check(attendance) as { event_id: string; player_id: string; status: TeamData['attendance'][number]['status'] }[]).map((r) => ({
          eventId: r.event_id,
          playerId: r.player_id,
          status: r.status,
        })),
        announcements: (check(announcements) as { id: string; title: string; body: string; created_at: string }[]).map((a) => ({
          id: a.id,
          title: a.title,
          body: a.body,
          createdAt: a.created_at,
        })),
        snacks: (check(snacks) as { id: string; event_id: string; item: string; player_id: string | null }[]).map((s) => ({
          id: s.id,
          eventId: s.event_id,
          item: s.item,
          playerId: s.player_id,
        })),
        members,
      };
    },
    async saveEvent(e) {
      const row = {
        kind: e.kind,
        title: e.title,
        starts_at: e.startsAt,
        ends_at: e.endsAt,
        arrival: e.arrival,
        location: e.location,
        uniform: e.uniform,
        notes: e.notes,
        canceled: e.canceled,
        plan_id: e.planId || null,
      };
      check(e.id ? await db.from('events').update(row).eq('id', e.id) : await db.from('events').insert(row));
    },
    async deleteEvent(id) {
      check(await db.from('events').delete().eq('id', id));
    },
    async setRsvp(eventId, playerId, status) {
      check(await db.from('rsvps').upsert({ event_id: eventId, player_id: playerId, status, updated_at: new Date().toISOString() }));
    },
    async setAttendance(eventId, playerId, status) {
      check(await db.from('attendance').upsert({ event_id: eventId, player_id: playerId, status }));
    },
    async savePlayer(p) {
      const row = { first_name: p.firstName, jersey: p.jersey, active: p.active };
      check(p.id ? await db.from('players').update(row).eq('id', p.id) : await db.from('players').insert(row));
    },
    async postAnnouncement(title, body) {
      check(await db.from('announcements').insert({ title, body }));
    },
    async deleteAnnouncement(id) {
      check(await db.from('announcements').delete().eq('id', id));
    },
    async addSnack(eventId, item) {
      check(await db.from('snack_slots').insert({ event_id: eventId, item }));
    },
    async claimSnack(slotId, playerId) {
      check(await db.rpc('claim_snack', { slot: slotId, player: playerId }));
    },
    async deleteSnack(id) {
      check(await db.from('snack_slots').delete().eq('id', id));
    },
    async saveMember(m) {
      const email = m.email.trim().toLowerCase();
      check(await db.from('members').upsert({ email, role: m.role }));
      check(await db.from('member_players').delete().eq('email', email));
      if (m.playerIds.length) check(await db.from('member_players').insert(m.playerIds.map((player_id) => ({ email, player_id }))));
    },
    async deleteMember(email) {
      check(await db.from('members').delete().eq('email', email));
    },
  };
}

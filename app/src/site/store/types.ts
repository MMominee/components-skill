// The private team area's data. Two stores fill it: a sample store that keeps
// made-up data in this browser, and the Supabase store for the real team.
import type { AttendanceStatus } from '../../components/AttendanceToggle';

export type { AttendanceStatus };
export type EventKind = 'practice' | 'game' | 'event';
export type RsvpStatus = 'going' | 'maybe' | 'no';
export type Role = 'coach' | 'family';

export interface TeamEvent {
  id: string;
  kind: EventKind;
  title: string;
  /** ISO date-time. */
  startsAt: string;
  endsAt: string | null;
  /** Arrival time as shown to families, like "8:30 AM". */
  arrival: string;
  location: string;
  uniform: string;
  notes: string;
  canceled: boolean;
  /** A practice plan from the public library, by id. */
  planId: string;
}

export interface Player {
  id: string;
  firstName: string;
  jersey: number | null;
  active: boolean;
}

export interface Rsvp {
  eventId: string;
  playerId: string;
  status: RsvpStatus;
}

export interface Attendance {
  eventId: string;
  playerId: string;
  status: AttendanceStatus;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface SnackSlot {
  id: string;
  eventId: string;
  item: string;
  playerId: string | null;
}

export interface Member {
  email: string;
  role: Role;
  playerIds: string[];
}

export interface Viewer {
  email: string;
  role: Role;
  playerIds: string[];
}

export interface TeamData {
  events: TeamEvent[];
  players: Player[];
  rsvps: Rsvp[];
  attendance: Attendance[];
  announcements: Announcement[];
  snacks: SnackSlot[];
  /** Only filled for the coach. */
  members: Member[];
}

export type SignInState =
  | { kind: 'signed-out' }
  | { kind: 'not-on-team'; email: string }
  | { kind: 'signed-in'; viewer: Viewer };

export interface TeamStore {
  mode: 'sample' | 'live';
  state(): Promise<SignInState>;
  /** Sample store: signs in straight away. Live store: emails a sign-in link. */
  signIn(email: string): Promise<void>;
  signOut(): Promise<void>;
  onChange(cb: () => void): () => void;
  load(viewer: Viewer): Promise<TeamData>;

  saveEvent(e: Omit<TeamEvent, 'id'> & { id?: string }): Promise<void>;
  deleteEvent(id: string): Promise<void>;
  setRsvp(eventId: string, playerId: string, status: RsvpStatus): Promise<void>;
  setAttendance(eventId: string, playerId: string, status: AttendanceStatus): Promise<void>;
  savePlayer(p: Omit<Player, 'id'> & { id?: string }): Promise<void>;
  postAnnouncement(title: string, body: string): Promise<void>;
  deleteAnnouncement(id: string): Promise<void>;
  addSnack(eventId: string, item: string): Promise<void>;
  claimSnack(slotId: string, playerId: string | null): Promise<void>;
  deleteSnack(id: string): Promise<void>;
  saveMember(m: Member): Promise<void>;
  deleteMember(email: string): Promise<void>;
}

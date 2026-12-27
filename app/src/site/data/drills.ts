// The drill library. drills.json uses the same fields as the Java soccer-practice-planner's
// data/drills.json, so the same file works in both apps.
import raw from './drills.json';
import { PLANS, type PracticePlan } from './plans';

export type Phase = 'WARM_UP' | 'MAIN' | 'GAME';

export const PHASE_LABEL: Record<Phase, string> = {
  WARM_UP: 'Warm-Up',
  MAIN: 'Main Activity',
  GAME: 'Game / Application',
};

export const PHASES: Phase[] = ['WARM_UP', 'MAIN', 'GAME'];

export interface Drill {
  id: string;
  name: string;
  topic: string;
  phase: Phase;
  minPlayers: number;
  maxPlayers: number;
  minutes: number;
  setup: string;
  ageGroup: string;
  videoUrl: string;
  coachingPoints: string[];
  equipment: string[];
}

export const DRILLS: Drill[] = raw as Drill[];

const byId = new Map(DRILLS.map((d) => [d.id, d]));

export function drillById(id: string): Drill | undefined {
  return byId.get(id);
}

export const TOPICS: string[] = [...new Set(DRILLS.map((d) => d.topic))].sort();

export interface DrillFilter {
  text: string;
  phase: Phase | '';
  topic: string;
  players: number | null;
}

/** Same search as the Java app: text in name, topic or setup; phase; topic; a player count the drill fits. */
export function filterDrills(drills: Drill[], f: DrillFilter): Drill[] {
  const q = f.text.trim().toLowerCase();
  return drills.filter(
    (d) =>
      (!q || `${d.name} ${d.topic} ${d.setup}`.toLowerCase().includes(q)) &&
      (!f.phase || d.phase === f.phase) &&
      (!f.topic || d.topic === f.topic) &&
      (f.players == null || (f.players >= d.minPlayers && f.players <= d.maxPlayers)),
  );
}

/** The time check from the Java session builder: "Over by 10 min (100 of 90)". */
export function timeCheck(planned: number, length: number): { ok: boolean; text: string } {
  if (planned === length) return { ok: true, text: `On time (${planned} of ${length} min)` };
  if (planned > length) return { ok: false, text: `Over by ${planned - length} min (${planned} of ${length})` };
  return { ok: false, text: `Under by ${length - planned} min (${planned} of ${length})` };
}

export function planMinutes(plan: PracticePlan): number {
  return plan.activities.reduce((sum, a) => sum + a.minutes, 0);
}

export function planById(id: string): PracticePlan | undefined {
  return PLANS.find((p) => p.id === id);
}

/** The plans that use a drill, for the "Used in" line on a drill. */
export function plansUsing(drillId: string): PracticePlan[] {
  return PLANS.filter((p) => p.activities.some((a) => a.drillId === drillId));
}

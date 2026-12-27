// Animated pitch diagrams. A scene is a list of steps; each step says where players
// and the ball are, plus one coaching point. Players left out of a step stay where they were.
// Distances are in yards, x to the right and y down.

/** a: our team, b: opponents or defenders, n: neutral players, k: keeper, c: coach. */
export type Team = 'a' | 'b' | 'n' | 'k' | 'c';

export type Point = [number, number];

export interface ScenePlayer {
  id: string;
  team: Team;
  /** Short text on the player, such as a position number. */
  label?: string;
}

export interface Goal {
  x: number;
  y: number;
  /** Mouth width in yards: about 2 for small goals, 8 for a full-size goal. */
  w: number;
  /** Which way the goal mouth faces: a goal on the right end line faces left. */
  faces: 'left' | 'right' | 'up' | 'down';
}

export interface Step {
  /** The coaching point shown under the pitch during this step. */
  say: string;
  at?: Record<string, Point>;
  /** A player's id (at their feet), a point, or null for no ball. Left out: same as the step before. */
  ball?: string | Point | null;
}

export interface Scene {
  title: string;
  /** Width and height of the area shown, in yards. */
  area: Point;
  /** Pitch lines to draw. 'half' is the attacking half with the goal on the right. */
  pitch?: 'half' | 'full' | 'none';
  cones?: Point[];
  goals?: Goal[];
  players: ScenePlayer[];
  steps: Step[];
}

export interface DrillScenes {
  /** One sentence on how the drill shows up in a real match. */
  link: string;
  drill: Scene;
  match: Scene;
}

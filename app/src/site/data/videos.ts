// Coaching videos the coach has approved, by drill id. A drill's own videoUrl in drills.json
// is used when it has no entry here. Only add a video after watching it.
export interface DrillVideo {
  url: string;
  /** Who made it, shown on the play button: "US Youth Soccer". */
  source: string;
}

export const VIDEOS: Record<string, DrillVideo> = {};

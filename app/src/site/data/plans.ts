// Practice plans built from the drill library. Each activity points at a drill by id
// and can set its own minutes and a note for this session.
export interface PlanActivity {
  drillId: string;
  minutes: number;
  notes?: string;
}

export interface PracticePlan {
  id: string;
  topic: string;
  objectives: string[];
  keyFunction: string;
  activities: PlanActivity[];
}

export const PLANS: PracticePlan[] = [
  {
    id: 'passing-receiving',
    topic: 'Passing and receiving',
    objectives: ['Quality of the pass: weight and accuracy', 'Body open to the field when receiving', 'First touch away from pressure'],
    keyFunction: 'Check the shoulder, open the body, take the first touch forward.',
    activities: [
      { drillId: 'dynamic-warm-up', minutes: 10 },
      { drillId: 'passing-gates', minutes: 12 },
      { drillId: 'receiving-half-turn', minutes: 15 },
      { drillId: 'rondo-5v2', minutes: 15 },
      { drillId: 'four-goal-game', minutes: 20 },
      { drillId: 'conditioned-scrimmage', minutes: 13, notes: 'Condition: two-touch in the middle third.' },
      { drillId: 'cool-down', minutes: 5 },
    ],
  },
  {
    id: 'beat-a-defender',
    topic: 'Beating a defender',
    objectives: ['Attack the defender with speed', 'Use a change of pace and direction', 'Know when to dribble and when to pass'],
    keyFunction: 'Run at them, make them commit, then go past or pass.',
    activities: [
      { drillId: 'dynamic-warm-up', minutes: 10 },
      { drillId: 'ball-mastery', minutes: 10 },
      { drillId: 'one-v-one-to-goal', minutes: 20 },
      { drillId: 'two-v-one-overlap', minutes: 15 },
      { drillId: 'conditioned-scrimmage', minutes: 30, notes: 'Condition: a goal after beating a player 1v1 counts double.' },
      { drillId: 'cool-down', minutes: 5 },
    ],
  },
  {
    id: 'defend-together',
    topic: 'Defending together',
    objectives: ['Pressure, cover and balance', 'Shift as a unit toward the ball', 'Win it back fast after losing it'],
    keyFunction: 'Nearest player presses, next player covers, everyone talks.',
    activities: [
      { drillId: 'dynamic-warm-up', minutes: 10 },
      { drillId: 'rondo-5v2', minutes: 15 },
      { drillId: 'transition-3v3', minutes: 15 },
      { drillId: 'defending-shape-4v4', minutes: 25 },
      { drillId: 'small-sided-7v7', minutes: 20 },
      { drillId: 'cool-down', minutes: 5 },
    ],
  },
  {
    id: 'finishing',
    topic: 'Finishing',
    objectives: ['Shoot early when you see the goal', 'Time runs into the box', 'Finish low and across the keeper'],
    keyFunction: 'Near post, far post, arrive late and fast.',
    activities: [
      { drillId: 'dynamic-warm-up', minutes: 10 },
      { drillId: 'passing-gates', minutes: 10 },
      { drillId: 'crossing-finishing', minutes: 20 },
      { drillId: 'two-v-one-overlap', minutes: 15 },
      { drillId: 'small-sided-7v7', minutes: 30 },
      { drillId: 'cool-down', minutes: 5 },
    ],
  },
  {
    id: 'keep-the-ball',
    topic: 'Keeping the ball',
    objectives: ['Make the field big in possession', 'Move after every pass', 'Switch play when one side is crowded'],
    keyFunction: 'Angles and distance: always give the passer two options.',
    activities: [
      { drillId: 'ball-mastery', minutes: 10 },
      { drillId: 'rondo-5v2', minutes: 15 },
      { drillId: 'possession-4v4-plus-3', minutes: 20 },
      { drillId: 'transition-3v3', minutes: 15 },
      { drillId: 'four-goal-game', minutes: 25 },
      { drillId: 'cool-down', minutes: 5 },
    ],
  },
];

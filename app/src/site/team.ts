// Team details shown on the public pages. Change these each season.
// Keep this file free of player names, family contacts and practice locations:
// everything here is public on the website.
export const TEAM = {
  name: 'Team 625',
  nickname: 'Titans',
  league: 'TVSA',
  ageGroup: 'U14',
  season: 'Spring season',
  coach: 'Coach Michael',
  /** Practice length in minutes, used by the practice-plan time check. */
  practiceMinutes: 90,
};

/** League rules for this age group, from the TVSA spring packet (Spring 2026). Check the new packet each season. */
export const LEAGUE_RULES = [
  '11v11 format, including the goalkeeper',
  'Games are played on Saturdays',
  'Size 5 ball',
  'Four 15-minute quarters with a 5-minute halftime',
  'Subs at the end of the 1st and 3rd quarters (continuous clock)',
  'Every player plays at least 50% of each game',
  'No parents or spectators behind the goals at any time (safety rule)',
  'Shin guards are worn under socks',
];

export const PARENT_EXPECTATIONS = [
  'Let the coach know ahead of time if your player will miss a practice or game (use the RSVP on the schedule).',
  'Be a positive role model at all times.',
  'No unsportsmanlike behavior, including arguing with referees or other parents.',
  'Please don’t coach from the sidelines unless asked.',
  'Every parent signs the Parent Code of Conduct at the first practice.',
];

export const PLAYER_EXPECTATIONS = [
  'Give your best effort every practice and game',
  'Be coachable: listen, try, adjust',
  'Respect teammates, opponents, referees and coaches',
  'Show good sportsmanship at all times',
  'Play fair and follow the rules',
  'Let the game flow: no arguing calls',
  'Support your teammates, especially after mistakes',
  'Arrive prepared: water, shin guards under socks, cleats',
];

export const TEAM_CULTURE = [
  'We compete hard, but we stay positive',
  'We learn from mistakes: no blaming or negativity',
  'We celebrate effort, improvement and teamwork',
  'We represent our team and community with pride and respect',
];

export const GEAR = ['Water bottle', 'Shin guards (under socks)', 'Cleats', 'Size 5 ball, with a name on it', 'Home and away jerseys on game days'];

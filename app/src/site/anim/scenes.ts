// One drill animation and one "In a match" animation for every drill in the library.
// Our team is green (a), opponents or defenders red (b), neutral players yellow (n),
// keepers purple (k) and the coach white (c). Half-pitch scenes attack the goal on the right.
import type { DrillScenes, ScenePlayer, Team } from './types';

const P = (id: string, team: Team, label?: string): ScenePlayer => ({ id, team, label });

export const SCENES: Record<string, DrillScenes> = {
  'dynamic-warm-up': {
    link: 'A warmed-up player wins the first race to the ball, and is less likely to get hurt doing it.',
    drill: {
      title: 'Dynamic warm-up lines',
      area: [24, 16],
      cones: [[2, 3], [2, 8], [2, 13], [22, 3], [22, 8], [22, 13]],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a')],
      steps: [
        { say: 'Each line starts behind its cone, 20 yards from the far cone.', at: { a1: [1, 3], a2: [1, 8], a3: [1, 13] }, ball: null },
        { say: 'High knees out to the far cone: stay tall, arms moving with the legs.', at: { a1: [22, 3], a2: [22, 8], a3: [22, 13] } },
        { say: 'Jog back, then go again with side shuffles, carioca and skips.', at: { a1: [2, 3], a2: [2, 8], a3: [2, 13] } },
        { say: 'Finish with two short sprints, at 75% and then 90%.', at: { a1: [23, 3], a2: [23, 8], a3: [23, 13] } },
      ],
    },
    match: {
      title: 'In a match: the first race to the ball',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a8', 'a', '8'), P('a9', 'a', '9'), P('b4', 'b', '4'), P('k', 'k', '1')],
      steps: [
        { say: 'Our midfielder plays the ball into space behind the defense.', at: { a8: [14, 36], a9: [27, 32], b4: [30, 27], k: [51, 34] }, ball: 'a8' },
        { say: 'Striker and defender sprint for it. The quicker first steps win.', ball: [41, 29] },
        { say: 'Our striker gets there first and is through on goal.', at: { a9: [41, 30], b4: [38, 27] }, ball: 'a9' },
      ],
    },
  },

  'ball-mastery': {
    link: 'Close control is what keeps the ball when an opponent closes you down in a tight space.',
    drill: {
      title: 'Ball mastery in the box',
      area: [20, 20],
      cones: [[0, 0], [20, 0], [0, 20], [20, 20]],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('c', 'c', 'C')],
      steps: [
        { say: 'Everyone dribbles freely in the box, ball close with small touches.', at: { a1: [5, 6], a2: [14, 5], a3: [6, 14], a4: [15, 15], c: [10, -1.5] }, ball: 'a1' },
        { say: 'Eyes up between touches to find open space.', at: { a1: [10, 9], a2: [16, 10], a3: [4, 9], a4: [11, 16] } },
        { say: 'The coach calls "turn": everyone changes direction with a pull-back or Cruyff turn.', at: { a1: [7, 12], a2: [12, 6], a3: [8, 4], a4: [16, 12] } },
        { say: 'Use both feet. Keep going until the next call.', at: { a1: [4, 16], a2: [8, 8], a3: [13, 3], a4: [17, 7] } },
      ],
    },
    match: {
      title: 'In a match: pressure in midfield',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a6', 'a', '6'), P('a2', 'a', '2'), P('b8', 'b', '8'), P('b10', 'b', '10')],
      steps: [
        { say: 'Our 6 has the ball in midfield and an opponent is closing fast.', at: { a6: [20, 32], a2: [10, 56], b8: [28, 30], b10: [16, 22] }, ball: 'a6' },
        { say: 'Small touches keep it close as the opponent arrives.', at: { a6: [21, 33], b8: [24, 31] } },
        { say: 'A pull-back and turn: the same move from the warm-up box.', at: { a6: [16, 40], b8: [21, 35] } },
        { say: 'Now there is space to pass to the open teammate.', at: { a2: [12, 54] }, ball: 'a2' },
      ],
    },
  },

  'passing-gates': {
    link: 'The gates are the gaps between opponents: a firm, accurate pass through a gap breaks their line.',
    drill: {
      title: 'Passing through gates',
      area: [30, 24],
      cones: [[8, 7.2], [8, 8.8], [20, 11.2], [20, 12.8], [12, 18.2], [12, 19.8], [24, 4.2], [24, 5.8]],
      players: [P('a1', 'a'), P('a2', 'a')],
      steps: [
        { say: 'Partners stand on each side of a gate, a yard between the cones.', at: { a1: [4, 8], a2: [12, 8] }, ball: 'a1' },
        { say: 'Pass through the gate: plant foot pointing at your partner, ankle locked.', ball: 'a2' },
        { say: 'Dribble to a new gate. Your partner runs to the other side and calls for it.', at: { a2: [17, 12], a1: [24, 12] } },
        { say: 'Pass through. Count your gates in 60 seconds.', ball: 'a1' },
        { say: 'Next round: left foot only, then one touch.', at: { a1: [12, 16], a2: [12, 22] }, ball: 'a1' },
      ],
    },
    match: {
      title: 'In a match: splitting two opponents',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a4', 'a', '4'), P('a6', 'a', '6'), P('b9', 'b', '9'), P('b10', 'b', '10'), P('b6', 'b', '6')],
      steps: [
        { say: 'Our center back has the ball. Two forwards leave a gap between them.', at: { a4: [4, 34], a6: [24, 36], b9: [13, 28], b10: [13, 40], b6: [30, 30] }, ball: 'a4' },
        { say: 'Our 6 shows in line with the gap and calls for it.', at: { a6: [22, 34] } },
        { say: 'A firm pass through the gate: both forwards are out of the game.', ball: 'a6', at: { b9: [12, 30], b10: [12, 38] } },
        { say: 'Our 6 turns and the team attacks.', at: { a6: [28, 38], b6: [29, 33] } },
      ],
    },
  },

  'rondo-5v2': {
    link: 'A rondo is midfield under pressure: angles and quick passes keep the ball until the forward pass opens.',
    drill: {
      title: 'Rondo 5v2',
      area: [12, 12],
      cones: [[0, 0], [12, 0], [0, 12], [12, 12]],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('a5', 'a'), P('b1', 'b'), P('b2', 'b')],
      steps: [
        { say: 'Five keep the ball on the outside, two defenders in the middle.', at: { a1: [0, 6], a2: [5, 0], a3: [12, 3], a4: [12, 9], a5: [5, 12], b1: [5, 5], b2: [7, 7] }, ball: 'a1' },
        { say: 'Pass and the defenders shift. Players next to the ball move to make an angle.', ball: 'a2', at: { b1: [5, 3], b2: [7, 5], a3: [12, 2], a1: [0, 4] } },
        { say: 'Open your body to see two options before the ball arrives.', ball: 'a3', at: { b1: [9, 3], b2: [8, 6], a4: [12, 8] } },
        { say: 'Split the defenders: the best pass in a rondo.', ball: 'a5', at: { a5: [6, 12] } },
        { say: 'Ten passes in a row is a point. Lose it, and you swap in.', ball: 'a1', at: { b1: [5, 8], b2: [4, 6] } },
      ],
    },
    match: {
      title: 'In a match: keeping the ball in midfield',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a4', 'a', '4'), P('a6', 'a', '6'), P('a8', 'a', '8'), P('a2', 'a', '2'), P('a10', 'a', '10'), P('b8', 'b', '8'), P('b10', 'b', '10')],
      steps: [
        { say: 'Our 6 is under pressure from two midfielders, like the two in the middle of the rondo.', at: { a4: [6, 40], a6: [18, 36], a8: [26, 22], a2: [14, 58], a10: [38, 30], b8: [22, 32], b10: [20, 42] }, ball: 'a6' },
        { say: 'Teammates make angles on both sides.', at: { a8: [25, 26], a4: [8, 38] } },
        { say: 'Quick pass to the open 8 before the trap closes.', ball: 'a8', at: { b8: [23, 30], b10: [16.5, 39.5] } },
        { say: 'The 8 plays forward into the 10. Possession became an attack.', ball: 'a10', at: { a10: [36, 30] } },
      ],
    },
  },

  'receiving-half-turn': {
    link: 'Receiving on the half-turn lets a midfielder face forward in one touch instead of passing back.',
    drill: {
      title: 'Receiving on the half-turn',
      area: [24, 10],
      cones: [[2, 5], [12, 7], [22, 5]],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('b1', 'b')],
      steps: [
        { say: 'Three in a line, 10 yards apart. Add a passive defender once it flows.', at: { a1: [2, 5], a2: [11, 5], a3: [22, 5], b1: [14, 3] }, ball: 'a1' },
        { say: 'Before the ball arrives, the middle player checks over the shoulder.', at: { a2: [11.5, 6] } },
        { say: 'Stand side-on and receive across the body with the back foot.', ball: 'a2' },
        { say: 'First touch goes forward, away from the defender.', at: { a2: [14, 7] } },
        { say: 'Pass to the far player. Rotate the middle player every minute.', ball: 'a3' },
      ],
    },
    match: {
      title: 'In a match: turning to face goal',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a4', 'a', '4'), P('a6', 'a', '6'), P('a9', 'a', '9'), P('b8', 'b', '8'), P('b5', 'b', '5')],
      steps: [
        { say: 'Our center back has the ball. Our 6 has an opponent behind.', at: { a4: [4, 34], a6: [20, 36], a9: [40, 33], b8: [24, 30], b5: [44, 30] }, ball: 'a4' },
        { say: 'The 6 checks the shoulder and sees where the space is.', at: { a6: [19, 37] } },
        { say: 'Open body, ball received across the body.', ball: 'a6', at: { b8: [22, 33] } },
        { say: 'The first touch turns forward, away from the pressure.', at: { a6: [25, 41] } },
        { say: 'Now facing goal, the 6 plays into the striker.', ball: 'a9', at: { a9: [38, 34] } },
      ],
    },
  },

  'one-v-one-to-goal': {
    link: 'This is the winger or striker who has to beat one defender to create a chance.',
    drill: {
      title: '1v1 to goal',
      area: [25, 20],
      cones: [[0, 0], [25, 0], [0, 20], [25, 20]],
      goals: [{ x: 25, y: 10, w: 6, faces: 'left' }],
      players: [P('a1', 'a'), P('b1', 'b'), P('k', 'k')],
      steps: [
        { say: 'The defender starts beside the goal and passes to the attacker.', at: { a1: [1, 10], b1: [24, 2], k: [24, 10] }, ball: 'b1' },
        { say: 'The attacker takes it forward at speed while the defender closes fast.', ball: 'a1', at: { a1: [5, 10], b1: [13, 8] } },
        { say: 'Defender: slow down, stay low and show them wide.', at: { a1: [8, 10], b1: [11, 9] } },
        { say: 'Attacker: change of pace and direction to go past.', at: { a1: [14, 14], b1: [11, 11] } },
        { say: 'Finish across the keeper, low.', at: { a1: [19, 12], b1: [15, 12] }, ball: [25, 8] },
      ],
    },
    match: {
      title: 'In a match: the winger against the fullback',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a7', 'a', '7'), P('a9', 'a', '9'), P('b2', 'b', '2'), P('b4', 'b', '4'), P('k', 'k', '1')],
      steps: [
        { say: 'Our winger gets the ball wide, 1v1 against their fullback.', at: { a7: [28, 7], a9: [38, 36], b2: [36, 10], b4: [42, 32], k: [51, 34] }, ball: 'a7' },
        { say: 'Attack at speed. The fullback has to decide.', at: { a7: [33, 8], b2: [37, 10] } },
        { say: 'A change of pace on the outside, and the winger is past.', at: { a7: [42, 6], b2: [38, 9] } },
        { say: 'Into the box. Cross to the striker or finish.', ball: [46, 31], at: { a9: [46, 32], b4: [44.5, 35.5] } },
      ],
    },
  },

  'two-v-one-overlap': {
    link: 'The overlap makes a 2v1 on the wing, one of the most common ways to get a cross in.',
    drill: {
      title: '2v1 with the overlap',
      area: [30, 30],
      cones: [[0, 0], [30, 0], [0, 30], [30, 30]],
      goals: [{ x: 30, y: 15, w: 8, faces: 'left' }],
      players: [P('a1', 'a'), P('a2', 'a'), P('b1', 'b'), P('k', 'k')],
      steps: [
        { say: 'Two attackers against one defender, 30 yards from goal.', at: { a1: [3, 13], a2: [3, 19], b1: [17, 15], k: [29, 15] }, ball: 'a1' },
        { say: 'The ball carrier dribbles at the defender to make them commit.', at: { a1: [12, 13], b1: [15, 14] } },
        { say: 'The partner calls and runs around the outside: the overlap.', at: { a2: [14, 25] } },
        { say: 'Pass in front of the runner so they take it in stride.', ball: 'a2', at: { a2: [20, 25], b1: [16, 18] } },
        { say: 'Finish in under 8 seconds.', at: { a2: [24, 21] }, ball: [30, 17] },
      ],
    },
    match: {
      title: 'In a match: the fullback overlaps the winger',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a7', 'a', '7'), P('a2', 'a', '2'), P('a9', 'a', '9'), P('b2', 'b', '2'), P('b4', 'b', '4'), P('k', 'k', '1')],
      steps: [
        { say: 'Our winger has the ball. Their fullback is the one defender.', at: { a7: [30, 12], a2: [20, 6], a9: [36, 36], b2: [36, 12], b4: [42, 32], k: [51, 34] }, ball: 'a7' },
        { say: 'The winger dribbles inside and our fullback starts the overlap.', at: { a7: [33, 15], b2: [36, 14], a2: [32, 4] } },
        { say: 'Their fullback is caught between two. The pass goes outside.', ball: 'a2', at: { a2: [40, 4] } },
        { say: 'Cross from the end line to the striker arriving.', at: { a2: [47, 6], a9: [46, 32], b4: [45, 36] }, ball: [46, 31] },
      ],
    },
  },

  'crossing-finishing': {
    link: 'This is the move itself: a cross from wide and two strikers attacking the near and far post.',
    drill: {
      title: 'Crossing and finishing',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a7', 'a', 'W'), P('a9', 'a', 'S'), P('a10', 'a', 'S'), P('k', 'k')],
      steps: [
        { say: 'A wide player dribbles toward the end line. Two strikers wait at the edge of the box.', at: { a7: [32, 6], a9: [32, 30], a10: [32, 40], k: [51, 34] }, ball: 'a7' },
        { say: 'Look up before crossing.', at: { a7: [47, 8] } },
        { say: 'One striker attacks the near post, one the far post. Arrive late and fast.', at: { a9: [46, 30], a10: [45, 42] } },
        { say: 'Cross between the keeper and the defenders.', ball: [47, 30] },
        { say: 'Finish low, across the keeper.', ball: [52.5, 37] },
      ],
    },
    match: {
      title: 'In a match: the switch and the cross',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a6', 'a', '6'), P('a11', 'a', '11'), P('a9', 'a', '9'), P('a10', 'a', '10'), P('b4', 'b', '4'), P('b5', 'b', '5'), P('k', 'k', '1')],
      steps: [
        { say: 'We switch play to our winger on the far side.', at: { a6: [22, 20], a11: [34, 62], a9: [34, 32], a10: [30, 26], b4: [44, 36], b5: [44, 28], k: [51, 34] }, ball: 'a6' },
        { say: 'The winger takes it toward the end line.', ball: 'a11', at: { a11: [46, 60] } },
        { say: 'Near post and far post runs, just like practice.', at: { a9: [47, 39], a10: [46, 27], b4: [47.5, 35.8], b5: [44, 30] } },
        { say: 'The cross finds the near-post run.', ball: [47, 39] },
        { say: 'A low finish across the keeper.', ball: [52.5, 31] },
      ],
    },
  },

  'possession-4v4-plus-3': {
    link: 'Having an extra player when we have the ball, and pressing straight away when we lose it, is how matches are controlled.',
    drill: {
      title: '4v4 plus 3 possession',
      area: [30, 25],
      cones: [[0, 0], [30, 0], [0, 25], [30, 25]],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('b1', 'b'), P('b2', 'b'), P('b3', 'b'), P('b4', 'b'), P('n1', 'n'), P('n2', 'n'), P('n3', 'n')],
      steps: [
        {
          say: 'Two teams of four, plus three neutrals who play with whoever has the ball.',
          at: { a1: [4, 4], a2: [26, 4], a3: [4, 21], a4: [26, 21], b1: [10, 9], b2: [20, 9], b3: [10, 16], b4: [20, 16], n1: [0, 12.5], n2: [30, 12.5], n3: [15, 12.5] },
          ball: 'a1',
        },
        { say: 'Make the field big: spread out wide and deep.', ball: 'n1', at: { b1: [6, 8], b3: [6, 15] } },
        { say: 'Move to a new angle after every pass.', ball: 'n3', at: { n3: [15, 10], a2: [24, 2] } },
        { say: 'Six passes in a row is a point.', ball: 'a4', at: { b4: [23, 18], b2: [19, 12] } },
        { say: 'Lose the ball? The nearest players win it back within 5 seconds.', ball: 'b4', at: { a4: [24.5, 19.8], a2: [24, 14], n2: [28, 16] } },
      ],
    },
    match: {
      title: 'In a match: an extra player in midfield',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a4', 'a', '4'), P('a6', 'a', '6'), P('a8', 'a', '8'), P('a10', 'a', '10'), P('a2', 'a', '2'), P('b6', 'b', '6'), P('b8', 'b', '8'), P('b10', 'b', '10')],
      steps: [
        { say: 'Three of theirs against four of ours in midfield: we have the extra player.', at: { a4: [4, 34], a6: [16, 34], a8: [24, 18], a10: [28, 46], a2: [14, 60], b6: [26, 34], b8: [18, 26], b10: [18, 42] }, ball: 'a4' },
        { say: 'Spread wide and deep so one of us is always free.', ball: 'a6', at: { b8: [17, 30] } },
        { say: 'The free player gets it, here our 8.', ball: 'a8', at: { b6: [25, 26] } },
        { say: 'Then the ball goes to where they are not: our 10.', ball: 'a10', at: { a10: [32, 46] } },
      ],
    },
  },

  'defending-shape-4v4': {
    link: 'Pressure, cover and balance is how a back four defends together in every match.',
    drill: {
      title: 'Defending as a back four',
      area: [52.5, 68],
      pitch: 'half',
      players: [
        P('a2', 'a', '2'), P('a4', 'a', '4'), P('a5', 'a', '5'), P('a3', 'a', '3'),
        P('b7', 'b', '7'), P('b9', 'b', '9'), P('b10', 'b', '10'), P('b11', 'b', '11'),
        P('c', 'c', 'C'), P('k', 'k', '1'),
      ],
      steps: [
        {
          say: 'Our back four protects the goal. The coach serves to the attackers at midfield.',
          at: { a2: [38, 14], a4: [40, 28], a5: [40, 40], a3: [38, 54], b7: [22, 10], b9: [24, 30], b10: [24, 40], b11: [22, 58], c: [2, 34], k: [50, 34] },
          ball: 'c',
        },
        { say: 'Ball to their wide player. The nearest defender presses.', ball: 'b7', at: { b7: [26, 12], a2: [31, 13] } },
        { say: 'The next defender covers, and the others shift across toward the ball.', at: { a4: [36, 20], a5: [39, 30], a3: [40, 42] } },
        { say: 'They switch play. Shift together: new pressure, new cover.', ball: 'b11', at: { b11: [26, 56], a3: [33, 53], a5: [37, 46], a4: [39, 36], a2: [40, 26] } },
        { say: 'Win it and pass or dribble through a gate at midfield.', ball: 'a3', at: { b11: [30, 55] } },
      ],
    },
    match: {
      title: 'In a match: the back four shifts as one',
      area: [52.5, 68],
      pitch: 'half',
      players: [
        P('a2', 'a', '2'), P('a4', 'a', '4'), P('a5', 'a', '5'), P('a3', 'a', '3'), P('a6', 'a', '6'),
        P('b7', 'b', '7'), P('b9', 'b', '9'), P('b8', 'b', '8'), P('k', 'k', '1'),
      ],
      steps: [
        { say: 'Their winger has the ball. Our fullback steps up to press.', at: { a2: [33, 12], a4: [39, 24], a5: [40, 36], a3: [39, 50], a6: [28, 28], b7: [27, 10], b9: [32, 32], b8: [20, 26], k: [50, 34] }, ball: 'b7' },
        { say: 'Our center back covers behind the press, and the line stays connected.', at: { a4: [37, 18], a5: [39, 28], a3: [40, 40] } },
        { say: 'The winger tries to pass inside. The 6 has closed the gap.', ball: [29, 22], at: { a6: [28, 22] } },
        { say: 'We win it and play forward.', ball: 'a6' },
      ],
    },
  },

  'transition-3v3': {
    link: 'The moment the ball changes teams decides most goals, for us and against us.',
    drill: {
      title: '3v3 transition to small goals',
      area: [25, 20],
      goals: [
        { x: 0, y: 5, w: 2.5, faces: 'right' },
        { x: 0, y: 15, w: 2.5, faces: 'right' },
        { x: 25, y: 5, w: 2.5, faces: 'left' },
        { x: 25, y: 15, w: 2.5, faces: 'left' },
      ],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('b1', 'b'), P('b2', 'b'), P('b3', 'b')],
      steps: [
        { say: 'Green attacks the goals on the right, red the goals on the left.', at: { a1: [8, 10], a2: [6, 4], a3: [6, 16], b1: [14, 10], b2: [18, 5], b3: [18, 15] }, ball: 'a1' },
        { say: 'Green loses the ball in the middle.', ball: 'b1', at: { a1: [12, 10], b1: [13.8, 10] } },
        { say: 'React first: the nearest green player presses at once.', at: { a1: [12, 9], a2: [9, 6], a3: [9, 14], b1: [11, 10] } },
        { say: 'Red attacks fast before green is back in shape.', ball: 'b2', at: { b2: [8, 6], a2: [6, 6] } },
        { say: 'Whoever wins it attacks the other way straight away.', ball: 'a2', at: { a3: [14, 16], a1: [14, 8] } },
      ],
    },
    match: {
      title: 'In a match: winning it back high up the field',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a8', 'a', '8'), P('a10', 'a', '10'), P('a9', 'a', '9'), P('b6', 'b', '6'), P('b4', 'b', '4'), P('b5', 'b', '5'), P('k', 'k', '1')],
      steps: [
        { say: 'We lose the ball in their half.', at: { a8: [30, 29], a10: [36, 40], a9: [42, 30], b6: [33, 32], b4: [44, 26], b5: [44, 40], k: [51, 34] }, ball: 'b6' },
        { say: 'The three nearest players press straight away.', at: { a8: [31, 29.5], a10: [35, 36], a9: [38, 29] } },
        { say: 'Their 6 panics and passes. We read it.', ball: [39, 37], at: { a10: [39, 38] } },
        { say: 'Won back close to goal: shoot before they recover.', ball: [52.5, 33], at: { a10: [42, 36] } },
      ],
    },
  },

  'four-goal-game': {
    link: 'If one side is crowded, switch to the other: the same choice our midfielders make in a match.',
    drill: {
      title: 'Four-goal game',
      area: [40, 35],
      goals: [
        { x: 40, y: 5, w: 3, faces: 'left' },
        { x: 40, y: 30, w: 3, faces: 'left' },
        { x: 0, y: 5, w: 3, faces: 'right' },
        { x: 0, y: 30, w: 3, faces: 'right' },
      ],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('b1', 'b'), P('b2', 'b'), P('b3', 'b'), P('b4', 'b')],
      steps: [
        { say: 'Green can score in either goal on the right.', at: { a1: [12, 17], a2: [22, 6], a3: [20, 28], a4: [28, 14], b1: [26, 8], b2: [30, 12], b3: [24, 22], b4: [34, 26] }, ball: 'a1' },
        { say: 'Green attacks the top goal and red crowds that side.', ball: 'a2', at: { a2: [27, 5], b1: [30, 5], b2: [33, 8], b3: [26, 17], b4: [35, 18] } },
        { say: 'Look up: the bottom goal is open. Switch play.', ball: 'a3', at: { a3: [26, 28] } },
        { say: 'Wide players stay wide, so the switch has someone to find.', at: { a3: [34, 29], b4: [36, 24] } },
        { say: 'Score in the open goal.', ball: [40, 30] },
      ],
    },
    match: {
      title: 'In a match: switching play',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a6', 'a', '6'), P('a7', 'a', '7'), P('a11', 'a', '11'), P('a9', 'a', '9'), P('b2', 'b', '2'), P('b8', 'b', '8'), P('b4', 'b', '4'), P('b3', 'b', '3')],
      steps: [
        { say: 'We attack down the left and their team shifts over.', at: { a6: [22, 24], a7: [36, 8], a11: [34, 60], a9: [38, 30], b2: [40, 10], b8: [32, 16], b4: [42, 24], b3: [42, 44] }, ball: 'a7' },
        { say: 'That side is crowded. The ball comes back to our 6.', ball: 'a6' },
        { say: 'The 6 switches it to the far winger, who stayed wide.', ball: 'a11', at: { b3: [42, 48] } },
        { say: 'Space to run at the defender and cross.', at: { a11: [44, 58], b3: [44, 52] } },
      ],
    },
  },

  'conditioned-scrimmage': {
    link: 'The condition makes the session topic happen again and again, so it is the first thing players try in a real game.',
    drill: {
      title: 'Scrimmage with a condition',
      area: [105, 68],
      pitch: 'full',
      players: [P('a2', 'a', '2'), P('a7', 'a', '7'), P('a9', 'a', '9'), P('a6', 'a', '6'), P('b4', 'b', '4'), P('b3', 'b', '3'), P('k', 'k', '1'), P('c', 'c', 'C')],
      steps: [
        { say: 'Today a goal after a cross counts double, so the players look wide.', at: { a2: [60, 6], a7: [78, 10], a9: [80, 34], a6: [62, 30], b4: [92, 32], b3: [86, 12], k: [103, 34], c: [52, 70] }, ball: 'a6' },
        { say: 'Coach: "Freeze." Our 6 was about to dribble into a crowd.', at: { c: [62, 66] } },
        { say: 'Show the better option: the overlap down the wing. Then play on.', ball: 'a2', at: { a2: [84, 4], a7: [84, 16], b3: [86, 10] } },
        { say: 'Cross, finish: double points.', ball: [99, 32], at: { a9: [98, 33], b4: [97, 37] } },
      ],
    },
    match: {
      title: 'In a match: the same chance, for real',
      area: [52.5, 68],
      pitch: 'half',
      players: [P('a2', 'a', '2'), P('a7', 'a', '7'), P('a9', 'a', '9'), P('a6', 'a', '6'), P('b4', 'b', '4'), P('b3', 'b', '3'), P('k', 'k', '1')],
      steps: [
        { say: 'Saturday: our 6 has the ball in the same spot.', at: { a2: [8, 6], a7: [26, 10], a9: [28, 34], a6: [10, 30], b4: [40, 32], b3: [34, 12], k: [51, 34] }, ball: 'a6' },
        { say: 'Because of Thursday, the 6 looks wide first.', ball: 'a2', at: { a2: [30, 4], a7: [32, 16], b3: [34, 10] } },
        { say: 'Cross and finish: the goal practice built.', ball: [47, 33], at: { a9: [47, 33], b4: [46, 37] } },
      ],
    },
  },

  'small-sided-7v7': {
    link: 'A 7v7 is the 11v11 game with fewer players, so every player touches the ball more and makes more decisions.',
    drill: {
      title: '7v7 to big goals',
      area: [55, 40],
      goals: [
        { x: 55, y: 20, w: 8, faces: 'left' },
        { x: 0, y: 20, w: 8, faces: 'right' },
      ],
      players: [
        P('ka', 'k', '1'), P('a2', 'a', '2'), P('a3', 'a', '3'), P('a6', 'a', '6'), P('a7', 'a', '7'), P('a8', 'a', '8'), P('a9', 'a', '9'),
        P('kb', 'k', '1'), P('b2', 'b', '2'), P('b3', 'b', '3'), P('b6', 'b', '6'), P('b9', 'b', '9'),
      ],
      steps: [
        {
          say: 'Two at the back, three in the middle, one up front. The keeper has the ball.',
          at: { ka: [1, 20], a2: [10, 10], a3: [10, 30], a6: [20, 20], a7: [24, 6], a8: [24, 34], a9: [36, 20], kb: [54, 20], b2: [44, 14], b3: [44, 26], b6: [32, 20], b9: [18, 22] },
          ball: 'ka',
        },
        { say: 'Keepers start the attack with a throw or a pass.', ball: 'a2' },
        { say: 'Keep the shape: spread out, give the passer options.', ball: 'a7', at: { a7: [30, 6], b2: [38, 9] } },
        { say: 'Shoot when you see the goal.', ball: 'a9', at: { a9: [42, 18], b3: [45, 22] } },
        { say: 'Shot, low into the corner.', ball: [55, 17] },
      ],
    },
    match: {
      title: 'In a match: the keeper starts the attack',
      area: [105, 68],
      pitch: 'full',
      players: [P('k', 'k', '1'), P('a2', 'a', '2'), P('a4', 'a', '4'), P('a5', 'a', '5'), P('a3', 'a', '3'), P('a6', 'a', '6'), P('a7', 'a', '7'), P('a9', 'a', '9'), P('b9', 'b', '9'), P('b10', 'b', '10'), P('b2', 'b', '2')],
      steps: [
        { say: 'Our keeper catches a cross. The team spreads out right away.', at: { k: [4, 34], a2: [18, 8], a4: [14, 26], a5: [14, 42], a3: [18, 60], a6: [30, 34], a7: [50, 8], a9: [62, 34], b9: [24, 30], b10: [26, 44], b2: [52, 14] }, ball: 'k' },
        { say: 'A quick throw to the fullback before they set up.', ball: 'a2', at: { a2: [22, 6] } },
        { say: 'Up the line to the winger, the same pattern as the 7v7.', ball: 'a7', at: { a7: [56, 6], b2: [58, 10] } },
        { say: 'Into the striker. From our goal to theirs in three passes.', ball: 'a9', at: { a9: [70, 30] } },
      ],
    },
  },

  'cool-down': {
    link: 'The halftime talk works the same way: one thing that went well and one thing to fix, in under 3 minutes.',
    drill: {
      title: 'Cool-down and team talk',
      area: [24, 16],
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('a5', 'a'), P('a6', 'a'), P('c', 'c', 'C')],
      steps: [
        { say: 'An easy jog around the area to bring the heart rate down.', at: { a1: [2, 2], a2: [8, 2], a3: [14, 2], a4: [20, 2], a5: [22, 8], a6: [22, 14], c: [12, 8] }, ball: null },
        { say: 'Static stretches: calves, quads, hamstrings, hips. About 20 seconds each.', at: { a1: [6, 6], a2: [12, 4], a3: [18, 6], a4: [18, 11], a5: [12, 13], a6: [6, 11] } },
        { say: 'Huddle up: one thing that went well, one thing to work on.', at: { a1: [9, 7], a2: [12, 6], a3: [15, 7], a4: [15, 10], a5: [12, 11], a6: [9, 10] } },
        { say: 'What is next on the schedule. Finish on something positive.', at: { c: [12, 8.5] } },
      ],
    },
    match: {
      title: 'In a match: the halftime talk',
      area: [105, 68],
      pitch: 'full',
      players: [P('a1', 'a'), P('a2', 'a'), P('a3', 'a'), P('a4', 'a'), P('a5', 'a'), P('a6', 'a'), P('c', 'c', 'C')],
      steps: [
        { say: 'Halftime: the team comes off to the bench.', at: { a1: [40, 30], a2: [60, 20], a3: [70, 40], a4: [30, 50], a5: [50, 44], a6: [56, 10], c: [52, 70] }, ball: null },
        { say: 'Water first, then a quick huddle.', at: { a1: [42, 62], a2: [47, 60], a3: [52, 59], a4: [57, 60], a5: [62, 62], a6: [45, 66], c: [53, 65.5] } },
        { say: 'One thing that went well, one thing to fix. Back on in 5 minutes.', at: { a1: [40, 30], a2: [60, 20], a3: [70, 40], a4: [30, 50], a5: [50, 44], a6: [56, 10], c: [52, 70] } },
      ],
    },
  },
};

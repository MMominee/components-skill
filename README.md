# Team 625 site and Components Playground

**Live site:** https://mmominee.github.io/components-skill/

## Team site

The site's home page is now a youth soccer team site, built to replace TeamSnap for one team.

- **Public pages:** home, team rules (league rules, player and parent expectations, what to bring),
  a searchable drill library where every drill has an animated pitch diagram and an "In a match"
  scene, and printable 90-minute practice plans with a time check.
- **Team area (private):** schedule with RSVPs (going, maybe, not going), snack and job sign-ups,
  add-to-calendar files, news posts with an "Email families" button, roster, attendance with a
  season summary, and a families list only the coach sees. Families sign in with a link sent to
  their email.

Nothing private is in this repository or on the public pages. Until the Supabase project is set up,
the team area runs on made-up sample data kept in the visitor's own browser.
[`supabase/SETUP.md`](supabase/SETUP.md) has the setup steps, and
[`supabase/schema.sql`](supabase/schema.sql) has the database and the rules for who sees what.

Where things live:

- `app/src/site/team.ts`: team name, season and rules text. Change it each season.
- `app/src/site/data/drills.json`: the drills, in the same format as the Java
  soccer-practice-planner's `data/drills.json`, so either app can use the file.
- `app/src/site/data/plans.ts`: the practice plans.
- `app/src/site/anim/scenes.ts`: the animated pitch diagrams, a drill scene and an "In a match" scene for
  every drill. Each step lists where players and the ball are, in yards, plus one coaching point.
- `app/src/site/data/videos.ts`: coaching videos the coach has watched and approved, by drill. YouTube
  videos load only after a tap, from YouTube's no-cookie address.
- `app/src/site/store/`: the team area's data, from Supabase or the sample store.

The components playground below is still on the site, under **Components playground** in the footer
(`#/playground`).

## Components Playground

**A web playground for interactive UI components: try them, tune them, copy their code.**

Seven components that react the moment you touch them, built with springs, pointer physics, canvas
and WebGL instead of plain CSS transitions. The playground lets you change how each one moves and
copy a working version with your settings into your own React project.

## What's in the playground

- **Tilt card:** tilts toward a mouse pointer, with a glow that follows it, and presses on touch.
- **Liquid button:** a WebGL fill that melts toward the pointer and squashes when pressed.
- **Snapping carousel:** drag, fling and snap between slides, with keyboard support.
- **Dust field:** a canvas of drifting particles that move out of the pointer's way.
- **Rising headline:** letters that rise in one after another and stay readable to screen readers.

**For the soccer practice planner**

- **Drill card:** a drill from the library (name, minutes, focus, age group) whose details and
  coaching points spring open when tapped, with an optional video link.
- **Attendance toggle:** present, late or absent for one player, with a marker that springs to the
  choice and full keyboard support (arrow keys, like any radio group).

**Controls**

- Spring presets (House, Snappy, Soft, Wobbly) and stiffness and damping sliders, with the damping
  ratio explained as you drag
- Settings per component: tilt angle, particle density, letter delay, and a replay button
- A reduced-motion switch, to see what visitors who turn off animation get
- **Copy code** under each component: copies the component, its stylesheet and every helper file it
  needs, plus a usage line with the settings you picked

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```
git clone https://github.com/MMominee/components-skill
cd components-skill
git checkout playground-app
npm install
npm run dev       # opens the playground at http://localhost:5173
```

Other commands:

```
npm run build     # type-checks, then writes the finished site to dist/app
npm run preview   # serves that finished build locally
```

Every push to `main` or `playground-app` rebuilds the site and publishes it to GitHub Pages
(`.github/workflows/pages.yml`).

## Where things are

| Folder | What's there |
|---|---|
| `app/src/components/` | The components and their stylesheets |
| `app/src/lib/` | Shared helpers: frame loop, springs, pointer, WebGL, canvas, snapping |
| `app/src/App.tsx` | The playground page and its controls |
| `app/src/CopyCodeButton.tsx` | Builds the code that Copy code puts on your clipboard |
| `skills/scrolltide-components/` | The original Claude skill these components came from (see Credits) |

## Using the Claude skill

The `skills/` folder is a Claude skill: instructions and tested patterns that Claude reads when you
ask it to build a component. To use this fork's copy in Claude Code:

```
/plugin marketplace add MMominee/components-skill
/plugin install components@mmominee
```

Or copy `skills/scrolltide-components` into `~/.claude/skills/`.

The skill's maintenance commands still work: `npm run check` checks the skill's files, and
`npm test` rebuilds every pattern from its docs, type-checks it and runs the component checker
(the checker needs a Chromium browser from Playwright).

## Credits

The components, patterns, house style and checker come from
[components-skill](https://github.com/scrolltide/components-skill) by Scrolltide, released under the
MIT License. This fork adds the playground app, its controls, the Copy code feature, the `spring`
setting on the tilt card, button and carousel, and the GitHub Pages publishing.

## License

MIT. See [LICENSE](LICENSE). The original copyright notice is kept, as the license requires.

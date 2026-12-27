import { GEAR, LEAGUE_RULES, PARENT_EXPECTATIONS, PLAYER_EXPECTATIONS, TEAM, TEAM_CULTURE } from '../team';

function List({ title, items, note }: { title: string; items: string[]; note?: string }) {
  return (
    <section className="site-panel">
      <h2>{title}</h2>
      {note && <p className="site-muted">{note}</p>}
      <ul className="site-checks">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </section>
  );
}

export function Rules() {
  return (
    <div className="site-page">
      <p className="site-eyebrow">Before the season</p>
      <h1>Team rules</h1>
      <p className="site-lede">How we play, what we expect, and what to bring. The coach goes over these at the first practice.</p>
      <div className="site-two">
        <List title={`${TEAM.league} ${TEAM.ageGroup} league rules`} items={LEAGUE_RULES} note="From the league's spring packet. The new packet each season has the final word." />
        <List title="Parents" items={PARENT_EXPECTATIONS} />
        <List title="Players" items={PLAYER_EXPECTATIONS} />
        <List title="Team culture" items={TEAM_CULTURE} />
        <List title="What to bring" items={GEAR} />
        <section className="site-panel">
          <h2>How we communicate</h2>
          <p>Practice times, game details, field or weather changes and team news are on the Team page. Families sign in with their email; nothing private is on the public pages.</p>
        </section>
      </div>
    </div>
  );
}

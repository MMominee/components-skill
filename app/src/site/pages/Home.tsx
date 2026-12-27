import { RiseText } from '../../components/RiseText';
import { TiltCard } from '../../components/TiltCard';
import { PLANS } from '../data/plans';
import { DRILLS } from '../data/drills';
import { href } from '../router';
import { GEAR, TEAM } from '../team';

const CARDS = [
  { path: 'team', label: 'For families', title: 'Schedule and RSVPs', body: 'See practices and games, say who is coming, sign up for snacks and read team news. Sign in with your email.' },
  { path: 'plans', label: 'For players', title: `${PLANS.length} practice plans`, body: 'What we work on at practice, drill by drill, with the coaching points.' },
  { path: 'drills', label: 'At home', title: `${DRILLS.length} drills`, body: 'Animated drills you can play step by step, each with the match moment it trains.' },
  { path: 'rules', label: 'Before the season', title: 'Team rules', body: 'League rules, what we expect from players and parents, and what to bring.' },
];

export function Home() {
  return (
    <>
      <section className="site-hero">
        <p className="site-eyebrow">
          {TEAM.league} {TEAM.ageGroup} · {TEAM.season}
        </p>
        <RiseText as="h1" text={`${TEAM.name} ${TEAM.nickname}`} />
        <p className="site-lede">
          Everything for the season in one place: the schedule, RSVPs, practice plans and team rules. Run by {TEAM.coach}.
        </p>
        <div className="site-row">
          <a className="site-button site-button--primary" href={href('team')}>
            Family sign-in
          </a>
          <a className="site-button" href={href('plans')}>
            See practice plans
          </a>
        </div>
      </section>

      <section className="site-cards" aria-label="Sections">
        {CARDS.map((c) => (
          <TiltCard key={c.path} maxTilt={6}>
            <p className="demo__label">{c.label}</p>
            <h2 className="demo__title">{c.title}</h2>
            <p className="demo__copy">{c.body}</p>
            <a className="demo__link" href={href(c.path)}>
              Open
            </a>
          </TiltCard>
        ))}
      </section>

      <section className="site-panel">
        <h2>Bring to every practice</h2>
        <ul className="site-checks">
          {GEAR.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p className="site-muted">Can't make it? RSVP on the schedule so the coach can plan the session.</p>
      </section>
    </>
  );
}

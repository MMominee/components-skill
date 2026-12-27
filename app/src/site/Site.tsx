import { Playground } from '../Playground';
import { DrillDetail } from './pages/DrillDetail';
import { Drills } from './pages/Drills';
import { Home } from './pages/Home';
import { PlanDetail, Plans } from './pages/Plans';
import { Rules } from './pages/Rules';
import { TeamArea } from './pages/TeamArea';
import { href, useRoute } from './router';
import { TEAM } from './team';
import './site.css';

const NAV: { path: string; label: string }[] = [
  { path: '', label: 'Home' },
  { path: 'team', label: 'Team' },
  { path: 'plans', label: 'Practice plans' },
  { path: 'drills', label: 'Drills' },
  { path: 'rules', label: 'Rules' },
];

export function Site() {
  const route = useRoute();
  const [page = '', sub] = route;

  let body;
  switch (page) {
    case '':
      body = <Home />;
      break;
    case 'team':
      body = <TeamArea tab={sub} />;
      break;
    case 'plans':
      body = sub ? <PlanDetail id={sub} /> : <Plans />;
      break;
    case 'drills':
      body = sub ? <DrillDetail id={sub} /> : <Drills />;
      break;
    case 'rules':
      body = <Rules />;
      break;
    case 'playground':
      body = <Playground />;
      break;
    default:
      body = (
        <section className="site-page">
          <h1>Page not found</h1>
          <p>
            <a href={href()}>Back to the home page</a>
          </p>
        </section>
      );
  }

  return (
    <>
      <header className="site-bar">
        <a className="site-bar__brand" href={href()}>
          <span className="site-bar__badge" aria-hidden="true">
            {TEAM.name.replace(/\D/g, '') || '⚽'}
          </span>
          <span>{TEAM.name}</span>
        </a>
        <nav aria-label="Main">
          <ul className="site-bar__nav">
            {NAV.map((n) => (
              <li key={n.path}>
                <a href={href(...(n.path ? [n.path] : []))} aria-current={page === n.path ? 'page' : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="site-main">{body}</main>
      <footer className="site-foot">
        <p>
          {TEAM.name} {TEAM.nickname} · {TEAM.league} {TEAM.ageGroup} · <a href={href('playground')}>Components playground</a>
        </p>
      </footer>
    </>
  );
}

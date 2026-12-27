import { DrillCard } from '../../components/DrillCard';
import { PHASES, PHASE_LABEL, drillById, planById, planMinutes, timeCheck } from '../data/drills';
import { PLANS } from '../data/plans';
import { href } from '../router';
import { TEAM } from '../team';
import { drillDescription } from './Drills';

export function Plans() {
  return (
    <div className="site-page">
      <p className="site-eyebrow">Practice plans</p>
      <h1>What we work on</h1>
      <p className="site-lede">
        Each plan is one {TEAM.practiceMinutes}-minute practice: a warm-up, the main activities and a game that puts it together.
      </p>
      <div className="site-cards">
        {PLANS.map((p) => {
          const check = timeCheck(planMinutes(p), TEAM.practiceMinutes);
          return (
            <a key={p.id} className="site-plan" href={href('plans', p.id)}>
              <span className="site-plan__time" data-ok={check.ok}>
                {planMinutes(p)} min
              </span>
              <h2>{p.topic}</h2>
              <p>{p.keyFunction}</p>
              <span className="site-muted">{p.activities.length} activities</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}

export function PlanDetail({ id }: { id: string }) {
  const plan = planById(id);
  if (!plan) {
    return (
      <div className="site-page">
        <h1>No such plan</h1>
        <a href={href('plans')}>All practice plans</a>
      </div>
    );
  }
  const total = planMinutes(plan);
  const check = timeCheck(total, TEAM.practiceMinutes);
  let clock = 0;

  return (
    <div className="site-page site-print">
      <p className="site-eyebrow">
        <a href={href('plans')}>Practice plans</a> / {plan.topic}
      </p>
      <h1>{plan.topic}</h1>
      <div className="site-row site-noprint">
        <span className="site-pill" data-ok={check.ok}>
          {check.text}
        </span>
        <button type="button" className="site-button" onClick={() => window.print()}>
          Print this plan
        </button>
      </div>

      <div className="site-two">
        <section className="site-panel">
          <h2>Objectives</h2>
          <ol>
            {plan.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ol>
        </section>
        <section className="site-panel">
          <h2>Key function</h2>
          <p>{plan.keyFunction}</p>
        </section>
      </div>

      {PHASES.map((phase) => {
        const acts = plan.activities.filter((a) => drillById(a.drillId)?.phase === phase);
        if (!acts.length) return null;
        return (
          <section key={phase} className="site-phase">
            <h2>
              {PHASE_LABEL[phase]} <span className="site-muted">{acts.reduce((s, a) => s + a.minutes, 0)} min</span>
            </h2>
            <div className="site-list">
              {acts.map((a) => {
                const d = drillById(a.drillId)!;
                const start = clock;
                clock += a.minutes;
                return (
                  <div key={`${phase}-${a.drillId}-${start}`} className="site-activity">
                    <span className="site-activity__clock">
                      {start}–{clock}′
                    </span>
                    <div>
                      <a className="site-watch" href={href('drills', d.id)}>
                        ▶ Watch it
                      </a>
                      <DrillCard
                        name={d.name}
                        minutes={a.minutes}
                        focus={d.topic}
                        ageGroup={d.ageGroup || undefined}
                        description={a.notes ? `${drillDescription(d)} ${a.notes}` : drillDescription(d)}
                        coachingPoints={d.coachingPoints}
                        videoUrl={d.videoUrl || undefined}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

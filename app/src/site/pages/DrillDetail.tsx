import { DrillAnimation } from '../anim/DrillAnimation';
import { SCENES } from '../anim/scenes';
import { VideoEmbed } from '../anim/VideoEmbed';
import { PHASE_LABEL, drillById, plansUsing } from '../data/drills';
import { VIDEOS } from '../data/videos';
import { href } from '../router';

export function DrillDetail({ id }: { id: string }) {
  const d = drillById(id);
  if (!d) {
    return (
      <div className="site-page">
        <h1>No such drill</h1>
        <a href={href('drills')}>All drills</a>
      </div>
    );
  }
  const scenes = SCENES[d.id];
  const video = VIDEOS[d.id] ?? (d.videoUrl ? { url: d.videoUrl, source: '' } : null);
  const used = plansUsing(d.id);
  const players = d.minPlayers === d.maxPlayers ? `${d.minPlayers}` : `${d.minPlayers} to ${d.maxPlayers}`;

  return (
    <div className="site-page">
      <p className="site-eyebrow">
        <a href={href('drills')}>Drills</a> / {d.topic}
      </p>
      <h1>{d.name}</h1>
      <dl className="site-facts site-facts--row">
        <dt>Part of practice</dt>
        <dd>{PHASE_LABEL[d.phase]}</dd>
        <dt>Time</dt>
        <dd>{d.minutes} min</dd>
        <dt>Players</dt>
        <dd>{players}</dd>
        {d.ageGroup && (
          <>
            <dt>Ages</dt>
            <dd>{d.ageGroup}</dd>
          </>
        )}
      </dl>

      {scenes && <DrillAnimation scenes={scenes} />}

      <div className="site-two site-gap">
        <section className="site-panel">
          <h2>How it runs</h2>
          <p>{d.setup}</p>
          {d.equipment.length > 0 && <p className="site-muted">Equipment: {d.equipment.join(', ')}</p>}
        </section>
        <section className="site-panel">
          <h2>Coaching points</h2>
          <ul className="site-checks">
            {d.coachingPoints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </div>

      {video && (
        <section className="site-panel">
          <h2>Video</h2>
          <VideoEmbed url={video.url} title={`${d.name} video`} source={video.source || undefined} />
        </section>
      )}

      {used.length > 0 && (
        <p className="site-used">
          Used in:{' '}
          {used.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ', '}
              <a href={href('plans', p.id)}>{p.topic}</a>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

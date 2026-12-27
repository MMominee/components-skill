import { useState, type FormEvent } from 'react';
import { store } from '../../store';
import { TEAM } from '../../team';
import { formatStamp } from '../../util';
import type { TabProps } from '../TeamArea';

/** Opens the coach's own email app with every family in Bcc. Nothing is sent from the website. */
function mailtoFamilies(emails: string[], subject: string, body: string): string {
  const params = new URLSearchParams({ bcc: emails.join(','), subject: `${TEAM.name}: ${subject}`, body });
  return `mailto:?${params.toString().replace(/\+/g, '%20')}`;
}

export function NewsTab({ viewer, data, act }: TabProps) {
  const coach = viewer.role === 'coach';
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const familyEmails = data.members.filter((m) => m.role === 'family').map((m) => m.email);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ok = await act(() => store.postAnnouncement(title.trim(), body.trim()));
    if (ok) {
      setTitle('');
      setBody('');
    }
  };

  return (
    <section>
      {coach && (
        <form className="site-panel site-form" onSubmit={submit}>
          <h2>Post to the team</h2>
          <label>
            <span>Headline</span>
            <input required value={title} placeholder="Field change for Saturday" onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label>
            <span>Message</span>
            <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
          </label>
          <div className="site-row">
            <button type="submit" className="site-button site-button--primary">
              Post
            </button>
            {familyEmails.length > 0 && title.trim() && (
              <a className="site-button" href={mailtoFamilies(familyEmails, title.trim(), body.trim())}>
                Email families too
              </a>
            )}
          </div>
          <p className="site-muted">Posting shows it here. "Email families too" opens your own email app with every family in Bcc, ready for you to send.</p>
        </form>
      )}

      {data.announcements.length === 0 && <p className="site-muted">No news yet.</p>}
      <div className="site-list">
        {data.announcements.map((a) => (
          <article key={a.id} className="site-panel site-news">
            <p className="site-muted">{formatStamp(a.createdAt)}</p>
            <h2>{a.title}</h2>
            {a.body && <p className="site-news__body">{a.body}</p>}
            {coach && (
              <div className="site-row">
                {familyEmails.length > 0 && (
                  <a className="site-chip site-chip--quiet" href={mailtoFamilies(familyEmails, a.title, a.body)}>
                    Email families
                  </a>
                )}
                <button
                  type="button"
                  className="site-chip site-chip--quiet"
                  onClick={() => window.confirm('Delete this post?') && void act(() => store.deleteAnnouncement(a.id))}
                >
                  Delete
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

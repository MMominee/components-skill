import { useState } from 'react';

/** The YouTube video id from a watch, short or embed link, or null. */
export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = /^\/(?:embed|shorts|live)\/([\w-]{6,})/.exec(u.pathname);
      return m ? m[1] : null;
    }
  } catch {
    // Not a link.
  }
  return null;
}

/**
 * A coaching video. YouTube loads only after a tap, from YouTube's no-cookie address,
 * so families who never press play aren't tracked. Other links open in a new tab.
 */
export function VideoEmbed({ url, title, source }: { url: string; title: string; source?: string }) {
  const [open, setOpen] = useState(false);
  const id = youtubeId(url);
  if (!id) {
    return (
      <p>
        <a href={url} target="_blank" rel="noopener noreferrer">
          Watch the video{source ? ` from ${source}` : ''}
        </a>
      </p>
    );
  }
  return (
    <div className="site-video">
      {open ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="site-video__play" onClick={() => setOpen(true)}>
          <span className="site-video__icon" aria-hidden="true">
            ▶
          </span>
          <span>
            Play the video{source ? ` from ${source}` : ''}
            <small>Opens YouTube inside this page</small>
          </span>
        </button>
      )}
    </div>
  );
}

// A tiny hash router: #/drills, #/plans/finishing. Hash routes work on GitHub Pages
// without any server setup, and the sign-in link can come back to the same address.
import { useEffect, useState } from 'react';

export function currentRoute(): string[] {
  const hash = window.location.hash.replace(/^#\/?/, '');
  // Supabase puts its sign-in tokens in the hash (#access_token=...). Those aren't routes.
  if (hash.includes('access_token=') || hash.includes('error=')) return ['team'];
  return hash.split('/').filter(Boolean).map(decodeURIComponent);
}

export function useRoute(): string[] {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const onChange = () => {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function href(...parts: string[]): string {
  return `#/${parts.map(encodeURIComponent).join('/')}`;
}

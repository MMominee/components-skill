import type { TeamEvent } from './store/types';

const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const stampFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const formatDay = (iso: string) => dayFmt.format(new Date(iso));
export const formatTime = (iso: string) => timeFmt.format(new Date(iso));
export const formatStamp = (iso: string) => stampFmt.format(new Date(iso));

export function formatWhen(e: Pick<TeamEvent, 'startsAt' | 'endsAt'>): string {
  const start = `${formatDay(e.startsAt)}, ${formatTime(e.startsAt)}`;
  return e.endsAt ? `${start} to ${formatTime(e.endsAt)}` : start;
}

/** For <input type="datetime-local">: local time, no seconds, no zone. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromLocalInput(value: string): string | null {
  return value ? new Date(value).toISOString() : null;
}

export const isPast = (e: Pick<TeamEvent, 'startsAt' | 'endsAt'>) => new Date(e.endsAt ?? e.startsAt).getTime() < Date.now() - 60 * 60 * 1000;

// ----- calendar file (.ics), so families can add games to their own calendar

function icsStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function icsText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
}

export function buildIcs(events: TeamEvent[], teamName: string): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${icsText(teamName)}//Team site//EN`, 'CALSCALE:GREGORIAN'];
  for (const e of events) {
    const end = e.endsAt ?? new Date(new Date(e.startsAt).getTime() + 60 * 60 * 1000).toISOString();
    const details = [e.arrival && `Arrive by ${e.arrival}`, e.uniform && `Uniform: ${e.uniform}`, e.notes].filter(Boolean).join('\n');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.id}@team-site`,
      `DTSTAMP:${icsStamp(new Date().toISOString())}`,
      `DTSTART:${icsStamp(e.startsAt)}`,
      `DTEND:${icsStamp(end)}`,
      `SUMMARY:${icsText(`${e.canceled ? 'CANCELED: ' : ''}${teamName} ${e.title}`)}`,
    );
    if (e.location) lines.push(`LOCATION:${icsText(e.location)}`);
    if (details) lines.push(`DESCRIPTION:${icsText(details)}`);
    if (e.canceled) lines.push('STATUS:CANCELLED');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// An item as an iCalendar file (RFC 5545), so it can go on a phone or family calendar.

import { addDays, type LocalDate, type LocalTime } from './local-date';
import type { Schedule } from './schedule';

export type IcsItem = { id: string; title: string; schedule: Schedule; notes?: string | null };

const day = (d: LocalDate) => d.replaceAll('-', '');
const dateTime = (d: LocalDate, t: LocalTime) => `${day(d)}T${t.replace(':', '')}00`;
const stamp = (ms: number) =>
  new Date(ms)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

/** RFC 5545 text: backslash, semicolon, comma and newlines are escaped. */
const text = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Lines longer than 75 octets are folded with CRLF and a space. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let current = '';
  let size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) {
      out.push(current);
      current = '';
      size = 0;
    }
    current += ch;
    size += n;
  }
  out.push(current);
  return out.join('\r\n ');
}

function start(s: Schedule): string[] {
  const at = 'at' in s ? s.at : undefined;
  const on =
    s.kind === 'once' ? s.on : s.kind === 'repeat' ? s.start : s.kind === 'expiry' ? s.expiresOn : null;
  if (!on) return [];
  if (at) return [`DTSTART;TZID=${s.tz}:${dateTime(on, at)}`, 'DURATION:PT30M'];
  return [`DTSTART;VALUE=DATE:${day(on)}`, `DTEND;VALUE=DATE:${day(addDays(on, 1))}`];
}

function repeat(s: Schedule): string[] {
  if (s.kind === 'repeat') {
    const until = s.until ? `;UNTIL=${day(s.until)}` : '';
    return [`RRULE:${s.rrule.replace(/^RRULE:/, '')}${s.rrule.includes('UNTIL=') ? '' : until}`];
  }
  if (s.kind === 'expiry' && s.renewEveryMonths)
    return [
      s.renewEveryMonths % 12 === 0
        ? `RRULE:FREQ=YEARLY;INTERVAL=${s.renewEveryMonths / 12}`
        : `RRULE:FREQ=MONTHLY;INTERVAL=${s.renewEveryMonths}`,
    ];
  return [];
}

/** Null for schedules a calendar can't hold (daily home help attendance). */
export function itemToIcs(item: IcsItem, now: number): string | null {
  const dtstart = start(item.schedule);
  if (dtstart.length === 0) return null;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Lifedesk//Lifedesk//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${item.id}@lifedesk`,
    `DTSTAMP:${stamp(now)}`,
    ...dtstart,
    ...repeat(item.schedule),
    `SUMMARY:${text(item.title)}`,
    ...(item.notes ? [`DESCRIPTION:${text(item.notes)}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${text(item.title)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

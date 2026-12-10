import { describe, expect, it } from 'vitest';

import { itemToIcs } from './ics';

const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);

describe('itemToIcs', () => {
  it('writes an all-day renewal that repeats yearly, with a reminder the day before', () => {
    const ics = itemToIcs(
      {
        id: 'abc',
        title: 'Car insurance, renew',
        schedule: { kind: 'expiry', expiresOn: '2027-03-14', tz: 'Europe/London', renewEveryMonths: 12 },
      },
      NOW,
    )!;
    expect(ics).toContain('DTSTART;VALUE=DATE:20270314\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20270315\r\n');
    expect(ics).toContain('RRULE:FREQ=YEARLY;INTERVAL=1\r\n');
    expect(ics).toContain('SUMMARY:Car insurance\\, renew\r\n');
    expect(ics).toContain('TRIGGER:-P1D');
    expect(ics).toContain('DTSTAMP:20261210T120000Z');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('keeps the time and zone of a timed alarm and the rule of a repeat', () => {
    const once = itemToIcs(
      {
        id: 'a',
        title: 'Flight',
        schedule: { kind: 'once', on: '2027-01-10', at: '05:00', tz: 'Asia/Kolkata' },
      },
      NOW,
    )!;
    expect(once).toContain('DTSTART;TZID=Asia/Kolkata:20270110T050000\r\n');
    const rent = itemToIcs(
      {
        id: 'b',
        title: 'Rent',
        schedule: {
          kind: 'repeat',
          rrule: 'FREQ=MONTHLY;BYMONTHDAY=1',
          start: '2027-01-01',
          tz: 'UTC',
          until: '2027-12-31',
        },
      },
      NOW,
    )!;
    expect(rent).toContain('RRULE:FREQ=MONTHLY;BYMONTHDAY=1;UNTIL=20271231\r\n');
  });

  it('returns null for daily home help and folds long lines', () => {
    expect(
      itemToIcs(
        { id: 'c', title: 'Cook', schedule: { kind: 'daily_service', days: ['MO'], tz: 'UTC' } },
        NOW,
      ),
    ).toBeNull();
    const long = itemToIcs(
      { id: 'd', title: 'x'.repeat(200), schedule: { kind: 'once', on: '2027-01-01', tz: 'UTC' } },
      NOW,
    )!;
    expect(long.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
});

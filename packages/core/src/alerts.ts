// Alert planning: which alerts should exist for an item, given its schedule, rules and `now`
// (docs/architecture/overview.md#the-scheduling-pipeline).

import { addDays, diffDays, isLocalTime, timeToMinutes, type LocalDate, type LocalTime } from './local-date';
import { occurrences, type Occurrence, type Schedule } from './schedule';
import { instantToLocal, localToInstant, toIso } from './zone';

export type AlertLevel = 'quiet' | 'notify' | 'nag' | 'ring';
export type BookedLevel = Exclude<AlertLevel, 'quiet'>;

export type AlertRule = {
  /** Negative = before the occurrence. Days move the wall-clock date; minutes move the instant. */
  offset: { days?: number; minutes?: number };
  /** Wall-clock time for the alert. Defaults to the occurrence time on day 0, else the settings default. */
  at?: LocalTime;
  level: AlertLevel;
  nagEveryMinutes?: number;
  nagUntil?: LocalTime;
};

export type PlannedAlert = {
  /** `itemId:occurrenceOn:ruleIndex`, plus `:nagN` for nag repeats. Stable across planner runs. */
  key: string;
  itemId: string;
  occurrenceOn: LocalDate;
  ruleIndex: number;
  fireAt: string;
  level: BookedLevel;
};

export type PlanOptions = {
  now: number;
  /** Planning window. Only alerts firing in (now, now + windowDays] are returned. */
  windowDays?: number;
  /** Wall-clock time for day-offset alerts without their own `at`. */
  defaultAt?: LocalTime;
};

export const DEFAULT_WINDOW_DAYS = 35;
export const DEFAULT_ALERT_TIME = '09:00';
export const DEFAULT_NAG_EVERY_MINUTES = 30;
export const DEFAULT_NAG_UNTIL = '21:00';

const MINUTE = 60_000;
const DAY = 86_400_000;

export const alertKey = (itemId: string, occurrenceOn: LocalDate, ruleIndex: number, nag?: number) =>
  `${itemId}:${occurrenceOn}:${ruleIndex}${nag ? `:nag${nag}` : ''}`;

export function parseAlertKey(key: string): {
  itemId: string;
  occurrenceOn: LocalDate;
  ruleIndex: number;
  nag: number;
} {
  const m = /^(.+):(\d{4}-\d{2}-\d{2}):(\d+)(?::nag(\d+))?$/.exec(key);
  if (!m) throw new Error(`Not an alert key: ${key}`);
  return { itemId: m[1]!, occurrenceOn: m[2]!, ruleIndex: Number(m[3]), nag: m[4] ? Number(m[4]) : 0 };
}

/** The instant a rule fires for one occurrence. */
export function fireInstant(
  occurrence: Occurrence,
  rule: AlertRule,
  tz: string,
  defaultAt: LocalTime = DEFAULT_ALERT_TIME,
): number {
  const days = rule.offset.days ?? 0;
  const time = rule.at ?? (days === 0 ? (occurrence.at ?? defaultAt) : defaultAt);
  const date = addDays(occurrence.on, days);
  return localToInstant(date, time, tz) + (rule.offset.minutes ?? 0) * MINUTE;
}

/** How long after creation a catch-up alert fires. */
export const CATCH_UP_MINUTES = 15;

/**
 * Something added close to its date (a passport expiring in 20 days, with alerts at -270, -180 and -30 days)
 * would otherwise get no early reminder at all. When every early alert (a negative day offset) for the first
 * occurrence after `created` was already past at creation, one Notify fires shortly after creation instead.
 * Returns that instant and the rule index it stands in for, or undefined.
 */
export function catchUpAlert(
  occurrence: Occurrence,
  rules: readonly AlertRule[],
  tz: string,
  created: number,
  defaultAt: LocalTime = DEFAULT_ALERT_TIME,
): { fire: number; ruleIndex: number } | undefined {
  const early = rules
    .map((rule, index) => ({ rule, index }))
    .filter(({ rule }) => rule.level !== 'quiet' && (rule.offset.days ?? 0) < 0);
  if (early.length === 0) return undefined;
  const fires = early.map(({ rule, index }) => ({ index, at: fireInstant(occurrence, rule, tz, defaultAt) }));
  if (fires.some((f) => f.at > created)) return undefined;
  const fire = created + CATCH_UP_MINUTES * MINUTE;
  const day = localToInstant(occurrence.on, occurrence.at ?? defaultAt, tz);
  if (fire >= day) return undefined;
  // Stands in for the early alert closest to the day; that rule's own key is free, since it never booked.
  const last = fires.reduce((a, b) => (b.at > a.at ? b : a));
  return { fire, ruleIndex: last.index };
}

/** Alerts that should be booked for one item right now. Quiet rules are never booked. */
export function planAlerts(
  item: { id: string; schedule: Schedule; alertRules: AlertRule[]; createdAt?: string },
  options: PlanOptions,
): PlannedAlert[] {
  const { now } = options;
  const windowEnd = now + (options.windowDays ?? DEFAULT_WINDOW_DAYS) * DAY;
  const tz = item.schedule.tz;
  const rules = item.alertRules
    .map((rule, index) => ({ rule, index }))
    .filter(
      (r): r is { rule: AlertRule & { level: BookedLevel }; index: number } => r.rule.level !== 'quiet',
    );
  if (rules.length === 0) return [];

  // Widen the occurrence range so an alert 15 days before an occurrence 45 days out still lands in the window.
  const reach = rules.map(
    ({ rule }) => (rule.offset.days ?? 0) + Math.ceil((rule.offset.minutes ?? 0) / 1440),
  );
  const today = instantToLocal(now, tz).date;
  const lastDay = instantToLocal(windowEnd, tz).date;
  const from = addDays(today, -Math.max(0, ...reach) - 1);
  const to = addDays(lastDay, -Math.min(0, ...reach) + 1);

  const out: PlannedAlert[] = [];
  const created = item.createdAt ? Date.parse(item.createdAt) : NaN;
  // Only an item made in the last few minutes can still have a catch-up ahead.
  let firstAfterCreation = created + CATCH_UP_MINUTES * MINUTE > now;
  for (const occ of occurrences(item.schedule, from, to)) {
    if (
      firstAfterCreation &&
      localToInstant(occ.on, occ.at ?? options.defaultAt ?? DEFAULT_ALERT_TIME, tz) > created
    ) {
      firstAfterCreation = false;
      const c = catchUpAlert(occ, item.alertRules, tz, created, options.defaultAt);
      if (c && c.fire > now && c.fire <= windowEnd)
        out.push({
          key: alertKey(item.id, occ.on, c.ruleIndex),
          itemId: item.id,
          occurrenceOn: occ.on,
          ruleIndex: c.ruleIndex,
          fireAt: toIso(c.fire),
          level: 'notify',
        });
    }
    for (const { rule, index } of rules) {
      const fire = fireInstant(occ, rule, tz, options.defaultAt);
      if (fire > now && fire <= windowEnd) {
        out.push({
          key: alertKey(item.id, occ.on, index),
          itemId: item.id,
          occurrenceOn: occ.on,
          ruleIndex: index,
          fireAt: toIso(fire),
          level: rule.level,
        });
      }
    }
  }
  return out.sort((a, b) => (a.fireAt < b.fireAt ? -1 : a.fireAt > b.fireAt ? 1 : a.key < b.key ? -1 : 1));
}

/**
 * After a nag alert fires (and the occurrence is still open), the next one in the chain, or undefined when
 * the nag window for that day has closed. Nags are chained one-shots, never a repeating alarm (alarms.md).
 */
export function nextNag(
  fired: Pick<PlannedAlert, 'key' | 'fireAt'>,
  rule: AlertRule,
  tz: string,
  now: number,
): PlannedAlert | undefined {
  if (rule.level !== 'nag') return undefined;
  const { itemId, occurrenceOn, ruleIndex, nag } = parseAlertKey(fired.key);
  const every = (rule.nagEveryMinutes ?? DEFAULT_NAG_EVERY_MINUTES) * MINUTE;
  const until = rule.nagUntil && isLocalTime(rule.nagUntil) ? rule.nagUntil : DEFAULT_NAG_UNTIL;
  const firstFire = Date.parse(fired.fireAt);
  // Catch up if the phone was asleep: skip repeats already in the past.
  const steps = Math.max(1, Math.floor((now - firstFire) / every) + 1);
  const next = firstFire + steps * every;
  const firedDay = instantToLocal(firstFire, tz).date;
  const local = instantToLocal(next, tz);
  // Something first due near or after the cut-off (a 21:30 medicine) still gets two repeats, within the day.
  const firstMinutes = timeToMinutes(instantToLocal(firstFire, tz).time);
  const cutoff = Math.min(23 * 60 + 59, Math.max(timeToMinutes(until), firstMinutes + (2 * every) / MINUTE));
  if (diffDays(local.date, firedDay) !== 0 || timeToMinutes(local.time) > cutoff) return undefined;
  return {
    key: alertKey(itemId, occurrenceOn, ruleIndex, nag + steps),
    itemId,
    occurrenceOn,
    ruleIndex,
    fireAt: toIso(next),
    level: 'nag',
  };
}

/** Stable positive 31-bit request code for an alert key (FNV-1a). `salt` resolves collisions. */
export function requestCodeFor(key: string, salt = 0): number {
  let h = 0x811c9dc5;
  const input = salt === 0 ? key : `${key}#${salt}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) & 0x7fffffff;
}

export type Loudness = 'usual' | 'quiet' | 'loud';

/**
 * The person's own say over an item's reminders, on top of the template's rules: how loud, and an extra
 * early heads-up `earlierDays` before. Stored in the item's fields as `_loudness` and `_earlier`.
 */
export function tuneAlerts(
  rules: readonly AlertRule[],
  { loudness = 'usual', earlierDays = 0 }: { loudness?: Loudness; earlierDays?: number },
): AlertRule[] {
  let out = rules.map((r) => ({ ...r }));
  if (loudness === 'quiet')
    out = out.map(({ nagEveryMinutes: _n, nagUntil: _u, ...r }) =>
      r.level === 'quiet' ? r : { ...r, level: 'notify' as const },
    );
  if (loudness === 'loud' && out.length > 0) {
    // The reminder closest to the day itself rings like an alarm.
    const day = (r: AlertRule) => (r.offset.days ?? 0) * 1440 + (r.offset.minutes ?? 0);
    const last = out.reduce((best, r, i) => (day(r) > day(out[best]!) ? i : best), 0);
    const { nagEveryMinutes: _n, nagUntil: _u, ...r } = out[last]!;
    out[last] = { ...r, level: 'ring' };
  }
  if (earlierDays > 0 && !out.some((r) => (r.offset.days ?? 0) <= -earlierDays))
    out.unshift({ offset: { days: -earlierDays }, level: 'notify' });
  return out;
}

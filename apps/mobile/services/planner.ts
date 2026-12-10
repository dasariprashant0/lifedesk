// Every write that changes when something is due runs the planner afterwards, so the booked alarms
// always match the database (docs/architecture/overview.md#the-scheduling-pipeline).

import { formatDate, type Locale } from '@munshi/core';
import {
  answerOccurrence,
  applyAlarmEvents,
  deleteItem,
  moveTimeZone,
  restoreItem,
  runPlanner,
  undoLogEntry,
  type LogEntry,
  type PlannerOptions,
  type Db,
  type NewRow,
  type WriteContext,
} from '@munshi/db';

import { getKv, setKv } from '@/db';
import i18n from '@/i18n';
import { deviceTimeZone } from '@/lib/format';
import { offerUndo } from '@/lib/undo';

import { alarms, nativeAlarms } from './alarms';

let running: Promise<unknown> = Promise.resolve();

/** The last planner or alarm-sync failure, shown on the alarm check screen. Cleared by the next good run. */
export let lastAlarmError: { at: number; message: string } | null = null;

function fail(where: string) {
  return (e: unknown) => {
    lastAlarmError = { at: Date.now(), message: `${where}: ${e instanceof Error ? e.message : String(e)}` };
    console.warn(where, e);
  };
}

/** Runs the planner. Calls are queued so two runs never diff against the same OS state. */
/** Notification words in the app language, for planned alerts and nag repeats alike. */
const alertText: NonNullable<PlannerOptions['text']> = (item, alert) => ({
  title: item.title,
  body: i18n.t(`notify.${alert.level}`, {
    date: formatDate(alert.occurrenceOn, (i18n.language === 'hi' ? 'hi' : 'en') as Locale),
  }),
});

/**
 * Never rejects: a screen that just saved something must not get stuck on an alarm the OS refused. The
 * failure goes to `lastAlarmError`, which the alarm check screen and Today's reliability card show.
 */
export function replan(db: Db): Promise<void> {
  const next = running.then(() => runPlanner(db, alarms, { now: Date.now(), text: alertText }));
  running = next.then(() => {
    lastAlarmError = null;
  }, fail('planner failed'));
  return running.then(() => undefined);
}

/** Marks an occurrence done, paid, came and so on, then replans. */
export async function answer(
  db: Db,
  ctx: WriteContext,
  entry: NewRow<'log_entries'> & { itemId: string; occurrenceOn: string },
): Promise<LogEntry> {
  const { entry: logged } = await answerOccurrence(db, ctx, alarms, entry);
  await dismiss(entry.itemId);
  await replan(db);
  return logged;
}

/** Answers, then offers "<title> · Paid  Undo" for a few seconds. */
export async function answerWithUndo(
  db: Db,
  ctx: WriteContext,
  entry: NewRow<'log_entries'> & { itemId: string; occurrenceOn: string },
  title: string,
): Promise<void> {
  const logged = await answer(db, ctx, entry);
  offerUndo(`${title} · ${i18n.t(`log.${logged.kind}`)}`, async () => {
    undoLogEntry(db, ctx, logged.id);
    await replan(db);
  });
}

/** Deletes an item, then offers to take it back. */
export async function deleteWithUndo(db: Db, ctx: WriteContext, id: string, title: string): Promise<void> {
  deleteItem(db, ctx, id);
  await dismiss(id);
  await replan(db);
  offerUndo(i18n.t('undo.deleted', { title }), async () => {
    restoreItem(db, ctx, id);
    await replan(db);
  });
}

/** Stops a ring or snooze still going for an item the user just answered or deleted. */
export async function dismiss(itemId: string): Promise<void> {
  await nativeAlarms?.dismissItem(itemId).catch(fail('dismiss failed'));
}

/**
 * Applies what the alarms module recorded while the app wasn't looking (fires, Stop, Mark done, missed
 * while off), then replans. Run on open and on resume.
 */
export function syncAlarms(db: Db, ctx: WriteContext): Promise<void> {
  const next = running.then(async () => {
    followTimeZone(db, ctx);
    if (nativeAlarms)
      await applyAlarmEvents(db, ctx, alarms, await nativeAlarms.consumeFireEvents(), alertText);
  });
  running = next.catch(fail('alarm events failed'));
  // Replans even if applying events failed, and never rejects: callers fire and forget, and the failure
  // is already on the alarm check screen.
  return running.then(() => replan(db)).catch(() => undefined);
}

/** After travel, items set in the old home zone ring at the same wall-clock time in the new one. */
function followTimeZone(db: Db, ctx: WriteContext) {
  const now = deviceTimeZone();
  const last = getKv<string>(db, 'tz.last');
  if (last && last !== now) moveTimeZone(db, ctx, last, now);
  if (last !== now) setKv(db, 'tz.last', now);
}

/** Live events while the app is up, so a nag fired in the foreground chains at once. */
export function watchAlarms(db: Db, ctx: WriteContext): () => void {
  if (!nativeAlarms) return () => {};
  return nativeAlarms.onEvent(() => void syncAlarms(db, ctx));
}

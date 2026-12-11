import { agenda, instantToLocal, type AgendaEntry } from '@munshi/core';
import { acknowledgeMissed, alerts, deleteItem, type Item } from '@munshi/db';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { getTemplate } from '@munshi/templates';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { useBudgetMonth } from '@/hooks/useBudgetMonth';
import { useMoneyMonth } from '@/hooks/useMoneyMonth';
import { useDb } from '@/db';
import { useAnswered, useItems } from '@/db/hooks';
import { logEntryFor, quickActions } from '@/lib/actions';
import { addExample } from '@/lib/sample';
import { offerUndo } from '@/lib/undo';
import { date, deviceTimeZone, relative, rupees } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { nativeAlarms } from '@/services/alarms';
import { backupDue, lastBackupAt, quietBackupNudge } from '@/services/backup';
import { checkForUpdate, installUpdate, pendingUpdate, skipUpdate } from '@/services/update';
import { answerWithUndo, replan } from '@/services/planner';
import { Button, Chip, ChipGroup, Row, Text, useTheme } from '@munshi/ui';

export default function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const appDb = useDb();
  const { db, ctx } = appDb;
  const items = useItems();
  const answered = useAnswered();
  const now = useNow();
  const today = instantToLocal(now, deviceTimeZone()).date;

  // Follows the clock, so the money line moves to the new month even if the app stays open.
  const [year, monthNo] = today.split('-').map(Number) as [number, number];
  const month = useMemo(() => ({ year, month: monthNo }), [year, monthNo]);
  const money = useMoneyMonth(month).data;
  const budget = useBudgetMonth(month).data;
  const moneyLine = [
    money && money.totals.duePaise > 0
      ? t('today.stillDue', { amount: rupees(money.totals.duePaise) })
      : null,
    budget
      ? t('today.planLeft', {
          amount: rupees(Math.max(0, budget.plan.plannedPaise - budget.plan.spentPaise)),
        })
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  // Reminders that never rang because the phone was off or the app was stopped: say so, never stay silent.
  const { data: missed } = useLiveQuery(db.select().from(alerts).where(eq(alerts.state, 'missed')));
  const missedTitles = [
    ...new Set(missed.map((a) => items.find((i) => i.id === a.itemId)?.title).filter(Boolean)),
  ].join(', ');

  const live = useMemo(() => items.filter((i) => i.status === 'active'), [items]);
  const {
    overdue,
    today: due,
    upcoming: ahead,
  } = useMemo(
    () =>
      agenda(live, answered, today, {
        aheadDays: 7,
        pastIsHistory: (i) => getTemplate(i.templateId)?.action === 'none',
      }),
    [live, answered, today],
  );
  // A daily medicine or alarm would fill the week with copies; show only its next one, and none if it is already due.
  const upcoming = useMemo(() => {
    const seen = new Set([...overdue, ...due].map((e) => e.item.id));
    return ahead.filter((e) => (seen.has(e.item.id) ? false : (seen.add(e.item.id), true)));
  }, [ahead, overdue, due]);
  // The next few things past this week, so a renewal months away is still visible on Today.
  const later = useMemo(() => {
    const seen = new Set([...overdue, ...due, ...ahead].map((e) => e.item.id));
    return agenda(live, answered, today, { lookBackDays: 0, aheadDays: 400 })
      .upcoming.filter((e) => e.daysAway > 7)
      .filter((e) => (seen.has(e.item.id) ? false : (seen.add(e.item.id), true)))
      .slice(0, 3);
  }, [live, answered, today, overdue, due, ahead]);
  const checkins = due.filter((e) => e.item.schedule.kind === 'daily_service');
  const needsYou = [...overdue, ...due.filter((e) => e.item.schedule.kind !== 'daily_service')];

  const row = (e: AgendaEntry<Item>) => {
    const template = getTemplate(e.item.templateId);
    const actions = quickActions(template, e.item);
    const when = [
      relative(e.daysAway),
      e.daysAway > 1 ? date(e.occurrence.on) : null,
      e.occurrence.at,
      e.more ? t('today.more', { count: e.more }) : null,
    ]
      .filter(Boolean)
      .join(' · ');
    const amount = e.item.amountPaise != null ? rupees(e.item.amountPaise) : undefined;
    return (
      <Row
        key={`${e.item.id}:${e.occurrence.on}`}
        title={e.item.title}
        meta={when}
        metaColor={e.daysAway < 0 ? 'danger' : 'muted'}
        trailing={amount && !e.item.title.includes(amount) ? amount : undefined}
        onPress={() => router.push(`/item/${e.item.id}`)}
        right={
          e.daysAway <= 0 && actions.length === 1 ? (
            <Button
              label={t(`log.${actions[0]!.kind}`)}
              onPress={() => {
                const kind = actions[0]!.kind;
                // A bill without a fixed amount asks how much, starting from last time's.
                if ((kind === 'paid' || kind === 'received') && e.item.amountPaise == null)
                  router.push({
                    pathname: '/log-amount',
                    params: { itemId: e.item.id, kind, on: e.occurrence.on, blank: '1' },
                  });
                else void answerWithUndo(db, ctx, logEntryFor(e.item, e.occurrence.on, kind), e.item.title);
              }}
            />
          ) : undefined
        }
      />
    );
  };

  // The home screen widget shows the same next three things, in the app's language.
  const widgetRows = [...needsYou, ...upcoming, ...later].slice(0, 3).map((e) => ({
    title: e.item.title,
    on: e.occurrence.on,
    ...(e.occurrence.at ? { at: e.occurrence.at } : {}),
  }));
  const widgetKey = JSON.stringify(widgetRows);
  useEffect(() => {
    void nativeAlarms
      ?.setWidget({ heading: t('widget.heading'), empty: t('widget.empty'), rows: JSON.parse(widgetKey) })
      .catch(() => undefined);
  }, [widgetKey, t]);

  const [, setQuieted] = useState(0);
  const firstItemAt = items.reduce<string | null>(
    (min, i) => (min === null || i.createdAt < min ? i.createdAt : min),
    null,
  );
  const showBackup = backupDue(appDb, now, firstItemAt);
  const lastBackup = lastBackupAt(appDb);

  // A newer GitHub release: checked on open and whenever the app comes back to the front.
  const [update, setUpdate] = useState(() => pendingUpdate(db));
  const [installing, setInstalling] = useState(false);
  const [updateFailed, setUpdateFailed] = useState(false);
  useEffect(() => {
    const check = () => void checkForUpdate(db, Date.now()).then(setUpdate);
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => sub.remove();
  }, [db]);

  const empty = needsYou.length === 0 && checkins.length === 0 && upcoming.length === 0;

  return (
    <Screen
      eyebrow={date(today)}
      title={t('tabs.today')}
      action={
        <View style={{ flexDirection: 'row', gap: theme.values.s2 }}>
          <Button variant="ghost" label={t('today.quickAdd')} onPress={() => router.push('/add/quick')} />
          <Button variant="solid" label={t('common.add')} onPress={() => router.push('/add')} />
        </View>
      }>
      {update ? (
        <View style={{ gap: theme.values.s2 }}>
          <Text>{t('update.available', { version: update.tag.replace(/^v/, '') })}</Text>
          {update.notes ? (
            <Text variant="small" color="muted" numberOfLines={6}>
              {update.notes}
            </Text>
          ) : null}
          {updateFailed ? (
            <Text variant="small" color="danger">
              {t('update.failed')}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', gap: theme.values.s2 }}>
            <Button
              variant="solid"
              label={installing ? t('update.downloading') : t('update.install')}
              disabled={installing}
              onPress={() => {
                setInstalling(true);
                setUpdateFailed(false);
                installUpdate(update)
                  .catch(() => setUpdateFailed(true))
                  .finally(() => setInstalling(false));
              }}
            />
            <Button
              variant="ghost"
              label={t('update.later')}
              onPress={() => {
                skipUpdate(db, update.tag);
                setUpdate(undefined);
              }}
            />
          </View>
        </View>
      ) : null}

      {showBackup ? (
        <View style={{ gap: theme.values.s2 }}>
          <Text>{t('today.backupDue')}</Text>
          <Text variant="small" color="muted">
            {lastBackup
              ? t('today.backupLast', { date: date(lastBackup.slice(0, 10)) })
              : t('today.backupNever')}
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.values.s2 }}>
            <Button variant="line" label={t('today.backupNow')} onPress={() => router.push('/backup')} />
            <Button
              variant="ghost"
              label={t('today.backupLater')}
              onPress={() => {
                quietBackupNudge(appDb, Date.now());
                setQuieted((n) => n + 1);
              }}
            />
          </View>
        </View>
      ) : null}

      {missed.length > 0 ? (
        <View style={{ gap: theme.values.s2 }}>
          <Text color="danger">{t('today.missed', { count: missed.length })}</Text>
          {missedTitles ? <Text color="muted">{missedTitles}</Text> : null}
          <Button
            variant="line"
            label={t('today.missedSeen')}
            onPress={() => acknowledgeMissed(db, new Date().toISOString())}
          />
        </View>
      ) : null}

      {moneyLine ? (
        <Row
          title={t('today.moneyThisMonth')}
          meta={moneyLine}
          trailing="›"
          onPress={() => router.push('/money')}
        />
      ) : null}

      {needsYou.length > 0 ? (
        <View>
          <Text variant="label">{t('today.needsYou')}</Text>
          {needsYou.map(row)}
        </View>
      ) : null}

      {checkins.length > 0 ? (
        <View style={{ gap: theme.values.s3 }}>
          <Text variant="label">{t('today.checkIn')}</Text>
          {checkins.map((e) => (
            <View key={e.item.id} style={{ gap: theme.values.s2 }}>
              <Text>{e.item.title}</Text>
              <ChipGroup>
                {quickActions(getTemplate(e.item.templateId), e.item).map((a) => (
                  <Chip
                    key={a.kind}
                    label={t(`log.${a.kind}`)}
                    onPress={() =>
                      void answerWithUndo(db, ctx, logEntryFor(e.item, e.occurrence.on, a.kind), e.item.title)
                    }
                  />
                ))}
              </ChipGroup>
            </View>
          ))}
        </View>
      ) : null}

      {upcoming.length > 0 ? (
        <View>
          <Text variant="label">{t('today.next7')}</Text>
          {upcoming.map(row)}
        </View>
      ) : null}

      {empty ? (
        <View style={{ gap: theme.values.s4 }}>
          <Text color="muted">{items.length === 0 ? t('today.start') : t('today.empty')}</Text>
          {items.length === 0 ? (
            <>
              <Button label={t('today.addFirst')} onPress={() => router.push('/add')} />
              <Button
                variant="ghost"
                label={t('today.tryExample')}
                onPress={() =>
                  void addExample(db, ctx, t('today.exampleTitle')).then((id) => {
                    if (!id) return;
                    offerUndo(t('today.exampleAdded'), async () => {
                      deleteItem(db, ctx, id);
                      await replan(db);
                    });
                  })
                }
              />
            </>
          ) : null}
        </View>
      ) : null}
      {later.length > 0 ? (
        <View>
          <Text variant="label">{t('today.later')}</Text>
          {later.map(row)}
        </View>
      ) : null}
    </Screen>
  );
}

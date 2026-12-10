import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { PermissionList, TestRing } from '@/components/Reliability';
import { Screen } from '@/components/Screen';
import { useAlarmHealth } from '@/hooks/useAlarmHealth';
import { useSettings } from '@/hooks/useMoneyMonth';
import { nativeAlarms } from '@/services/alarms';
import { date, deviceTimeZone } from '@/lib/format';
import { lastAlarmError, replan } from '@/services/planner';
import { instantToLocal } from '@munshi/core';
import { Button, Row, Text, useTheme } from '@munshi/ui';

/** Reminder health: is the native module there, what is allowed, what is booked, and a test ring. */
export default function AlarmCheckScreen() {
  const { t } = useTranslation('you');
  const { t: tc } = useTranslation();
  const theme = useTheme();
  const { db } = useSettings();
  const health = useAlarmHealth();
  const { oem, booked, error, loadError } = health;
  const [status, setStatus] = useState<string | null>(null);

  const replanNow = async () => {
    await replan(db).catch(() => undefined);
    setStatus(lastAlarmError ? null : t('alarmCheck.replanned'));
    await health.reload();
  };

  // The app's own date format and language, not the system locale's 12/6/2026, 4:37:25 PM.
  const when = (ms: number) => {
    const local = instantToLocal(ms, deviceTimeZone());
    return `${date(local.date)} · ${local.time}`;
  };

  return (
    <Screen title={t('alarmCheck.title')} onBack={() => router.back()}>
      <Text>{nativeAlarms ? t('alarmCheck.native') : t('alarmCheck.interim')}</Text>
      {oem ? (
        <Text variant="small" color="muted">
          {`${oem.brand} ${oem.model} · ${oem.os} ${oem.osVersion} · Android SDK ${oem.sdk}`}
        </Text>
      ) : null}

      {error ? (
        <View style={{ gap: theme.values.s1 }}>
          <Text variant="label" color="danger">
            {t('alarmCheck.lastError')}
          </Text>
          <Text variant="small" selectable>{`${when(error.at)}\n${error.message}`}</Text>
        </View>
      ) : null}
      {loadError ? (
        <Text variant="small" color="danger" selectable>
          {loadError}
        </Text>
      ) : null}

      {nativeAlarms ? (
        <>
          <TestRing onBooked={() => void health.reload()} />

          <View>
            <Text variant="label" accessibilityRole="header">
              {t('alarmCheck.permissions')}
            </Text>
            <PermissionList health={health} />
          </View>

          <View style={{ gap: theme.values.s2 }}>
            <Text variant="label" accessibilityRole="header">
              {t('alarmCheck.booked', { count: booked.length })}
            </Text>
            {booked.length === 0 ? (
              <Text variant="small" color="muted">
                {t('alarmCheck.none')}
              </Text>
            ) : (
              booked
                .slice()
                .sort((a, b) => a.fireAt.localeCompare(b.fireAt))
                .map((a) => (
                  <Row
                    key={a.requestCode}
                    title={a.title || a.key}
                    meta={when(Date.parse(a.fireAt))}
                    trailing={tc(`level.${a.level}`)}
                  />
                ))
            )}
            <Button label={t('alarmCheck.replan')} onPress={() => void replanNow()} />
            {status ? <Text variant="small">{status}</Text> : null}
          </View>
        </>
      ) : null}
    </Screen>
  );
}

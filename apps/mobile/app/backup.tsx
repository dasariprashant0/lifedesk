import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { getKv, useDb } from '@/db';
import { date } from '@/lib/format';
import {
  deleteEverything,
  pickBackup,
  shareBackup,
  shareCsv,
  lastBackupAt,
  snapshotDate,
  undoLastChange,
  type PickedBackup,
} from '@/services/backup';
import { MIN_PASSPHRASE } from '@munshi/db';
import { Button, Chip, Field, Text, useTheme } from '@munshi/ui';

/** Backup to a file, restore from one, delete everything. Android's own backup also copies the data to Google Drive. */
export default function BackupScreen() {
  const { t } = useTranslation('you');
  const { t: tc } = useTranslation();
  const theme = useTheme();
  const appDb = useDb();
  // Opened from the welcome screen: after a restore, carry on to the permissions step.
  const [firstRun] = useState(() => !getKv(appDb.db, 'onboarded'));
  const [status, setStatus] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState(snapshotDate);
  const [lastAt, setLastAt] = useState(() => lastBackupAt(appDb));
  const [lockOn, setLockOn] = useState(false);
  const [pass, setPass] = useState('');
  const [pass2, setPass2] = useState('');
  const [busy, setBusy] = useState(false);
  // A locked file picked for restore, waiting for its passphrase.
  const [locked, setLocked] = useState<Extract<PickedBackup, { ok: 'locked' }> | null>(null);
  const [unlockPass, setUnlockPass] = useState('');

  const passError = !lockOn
    ? undefined
    : pass.length < MIN_PASSPHRASE
      ? t('backup.lock.tooShort', { count: MIN_PASSPHRASE })
      : pass !== pass2
        ? t('backup.lock.mismatch')
        : undefined;
  const [showPassError, setShowPassError] = useState(false);

  const backup = async () => {
    if (passError) {
      setShowPassError(true);
      return;
    }
    setBusy(true);
    setStatus(lockOn ? t('backup.lock.working') : null);
    try {
      await shareBackup(appDb, lockOn ? pass : undefined);
      setLastAt(lastBackupAt(appDb));
      setStatus(t(lockOn ? 'backup.lock.shared' : 'backup.shared'));
    } catch (e) {
      setStatus(t('backup.error.shareFailed', { detail: e instanceof Error ? e.message : String(e) }));
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    setLocked(null);
    review(await pickBackup(appDb).catch(() => ({ ok: false, error: 'unreadable' }) as const));
  };

  const unlock = async () => {
    if (!locked) return;
    setBusy(true);
    setStatus(t('backup.lock.working'));
    const opened = await locked.unlock(unlockPass);
    setBusy(false);
    if (opened.ok !== false) {
      setLocked(null);
      setUnlockPass('');
    }
    review(opened);
  };

  const review = (picked: PickedBackup) => {
    if (picked.ok === 'locked') {
      setStatus(null);
      setLocked(picked);
      return;
    }
    if (!picked.ok) {
      setStatus(picked.error === 'canceled' ? null : t(`backup.error.${picked.error}`));
      return;
    }
    setStatus(null);
    Alert.alert(
      t('backup.restoreTitle'),
      t('backup.restoreBody', { count: picked.items, date: date(picked.exportedAt.slice(0, 10)) }),
      [
        { text: tc('common.cancel'), style: 'cancel' },
        {
          text: t('backup.restoreConfirm'),
          style: 'destructive',
          onPress: () =>
            void picked.restore().then(
              (n) => {
                setStatus(t('backup.restored', { count: n }));
                router.replace(firstRun ? { pathname: '/onboarding', params: { step: 'reliability' } } : '/');
              },
              // The restore runs in one transaction, so a bad file leaves the phone's data as it was;
              // if only the alarms failed, the data is in and the alarm check shows why.
              () => {
                setSnapshot(snapshotDate());
                setStatus(t('backup.error.afterRestore'));
              },
            ),
        },
      ],
    );
  };

  const wipe = () =>
    Alert.alert(t('backup.deleteTitle'), t('backup.deleteBody'), [
      { text: tc('common.cancel'), style: 'cancel' },
      {
        text: t('backup.deleteConfirm'),
        style: 'destructive',
        onPress: () =>
          void deleteEverything(appDb)
            .then(
              () => setStatus(t('backup.deleted')),
              () => setStatus(t('backup.alarmsFailed')),
            )
            .finally(() => setSnapshot(snapshotDate())),
      },
    ]);

  return (
    <Screen title={t('backup.title')} onBack={() => router.back()}>
      <Text color="muted">{t('backup.intro')}</Text>
      <Text variant="label" color={lastAt ? 'muted' : 'danger'}>
        {lastAt ? t('backup.last', { date: date(lastAt.slice(0, 10)) }) : t('backup.never')}
      </Text>
      <View style={{ gap: theme.values.s3 }}>
        <View style={{ flexDirection: 'row' }}>
          <Chip label={t('backup.lock.toggle')} selected={lockOn} onPress={() => setLockOn(!lockOn)} />
        </View>
        {lockOn ? (
          <>
            <Text variant="small" color="muted">
              {t('backup.lock.warning')}
            </Text>
            <Field
              label={t('backup.lock.passphrase')}
              value={pass}
              onChangeText={setPass}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Field
              label={t('backup.lock.again')}
              value={pass2}
              onChangeText={setPass2}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={showPassError ? passError : undefined}
            />
          </>
        ) : null}
        <Button variant="solid" label={t('backup.now')} disabled={busy} onPress={() => void backup()} />
        <Button label={t('backup.restore')} disabled={busy} onPress={() => void restore()} />
        {locked ? (
          <>
            <Field
              label={t('backup.lock.enter')}
              value={unlockPass}
              onChangeText={setUnlockPass}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Button
              variant="solid"
              label={t('backup.lock.unlock')}
              disabled={busy || unlockPass.length === 0}
              onPress={() => void unlock()}
            />
          </>
        ) : null}
        <Button
          variant="ghost"
          label={t('backup.csv')}
          onPress={() =>
            void shareCsv(appDb).catch((e: unknown) =>
              setStatus(
                t('backup.error.shareFailed', { detail: e instanceof Error ? e.message : String(e) }),
              ),
            )
          }
        />
        {status ? <Text variant="small">{status}</Text> : null}
      </View>
      {snapshot ? (
        <Button
          variant="line"
          label={t('backup.undo', { date: date(snapshot.slice(0, 10)) })}
          onPress={() =>
            void undoLastChange(appDb).then(
              (n) => setStatus(t('backup.restored', { count: n })),
              () => setStatus(t('backup.error.unreadable')),
            )
          }
        />
      ) : null}
      <View style={{ gap: theme.values.s2 }}>
        <Text variant="label">{t('backup.dangerTitle')}</Text>
        <Button variant="danger" label={t('backup.delete')} onPress={wipe} />
      </View>
    </Screen>
  );
}

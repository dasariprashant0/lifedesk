import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { setAsideUnreadableDb, shareUnreadableDb } from '@/services/recovery';
import { Button, Text, useTheme } from '@munshi/ui';

type Props = { error: Error; onRetry: () => void };

/** Shown instead of the app when the database won't open. Every way out keeps the old file. */
export function DbRecovery({ error, onRetry }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [status, setStatus] = useState<string | null>(null);

  const share = () => void shareUnreadableDb().catch(() => setStatus(t('recovery.shareFailed')));

  const startFresh = () =>
    Alert.alert(t('recovery.freshTitle'), t('recovery.freshBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('recovery.freshConfirm'),
        style: 'destructive',
        onPress: () => void setAsideUnreadableDb().then(onRetry, () => setStatus(t('recovery.freshFailed'))),
      },
    ]);

  return (
    <Screen title={t('recovery.title')}>
      <Text>{t('recovery.body')}</Text>
      <View style={{ gap: theme.values.s3 }}>
        <Button variant="solid" label={t('recovery.retry')} onPress={onRetry} />
        <Button label={t('recovery.share')} onPress={share} />
        <Button variant="danger" label={t('recovery.fresh')} onPress={startFresh} />
      </View>
      {status ? (
        <Text color="danger" accessibilityLiveRegion="polite">
          {status}
        </Text>
      ) : null}
      <Text variant="small" color="muted" selectable>
        {t('recovery.detail', { message: error.message })}
      </Text>
    </Screen>
  );
}

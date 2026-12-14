import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clearUndo, subscribeUndo, type Undo } from '@/lib/undo';
import { Text, useTheme } from '@munshi/ui';

const SHOW_MS = 6000;
// Sits above the bottom tabs (icon, label and the 2px marker).
const TAB_BAR = 64;

/** "Marked paid · Undo", in the foreground colour, above the tabs. Gone after six seconds. */
export function UndoBar() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [undo, setUndo] = useState<Undo | null>(null);

  useEffect(() => subscribeUndo(setUndo), []);
  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => clearUndo(undo.id), SHOW_MS);
    return () => clearTimeout(timer);
  }, [undo]);

  if (!undo) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrap,
        { bottom: insets.bottom + TAB_BAR + theme.values.s2, paddingHorizontal: theme.values.s4 },
      ]}>
      <View
        accessibilityLiveRegion="polite"
        style={[styles.bar, { backgroundColor: theme.colors.foreground, padding: theme.values.s3 }]}>
        <Text color="background" style={styles.message}>
          {undo.message}
        </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => {
            clearUndo(undo.id);
            void undo.run();
          }}>
          <Text color="background" style={styles.action}>
            {t('common.undo')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  message: { flex: 1 },
  // Underlined in the bar's own colour: the accent fails contrast on the light bar in dark mode.
  action: { textDecorationLine: 'underline' },
});

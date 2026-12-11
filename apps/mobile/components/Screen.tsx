import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, StyleSheet, View, type FlatListProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text, useTheme } from '@munshi/ui';

type Props<T> = {
  title: string;
  /** Small line above the title, e.g. the date or the pack. */
  eyebrow?: string;
  /** Header action on the right, e.g. an Add button. */
  action?: ReactNode;
  /** Shows a Back link above the title. */
  onBack?: () => void;
  /** Pinned below the scroll area, e.g. a Save button. */
  footer?: ReactNode;
  children?: ReactNode;
  /**
   * A long list under the header, rendered lazily so a few hundred rows stay smooth on low-end phones.
   * `children` sit above it, `listFooter` below.
   */
  list?: Pick<FlatListProps<T>, 'data' | 'renderItem' | 'keyExtractor'>;
  listFooter?: ReactNode;
};

export function Screen<T>({ title, eyebrow, action, onBack, footer, children, list, listFooter }: Props<T>) {
  const theme = useTheme();
  const { t } = useTranslation();
  const pad = theme.values.s5;

  const head = (
    <>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          hitSlop={12}
          style={{ alignSelf: 'flex-start', paddingVertical: theme.values.s1 }}>
          <Text color="muted">{t('common.back')}</Text>
        </Pressable>
      ) : null}
      <View style={styles.header}>
        <View style={styles.fill}>
          {eyebrow ? <Text variant="label">{eyebrow}</Text> : null}
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </View>
        {action}
      </View>
      {children}
    </>
  );

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.fill, { backgroundColor: theme.colors.background }]}>
      {list ? (
        <FlatList
          {...list}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: pad }}
          ListHeaderComponent={<View style={{ gap: theme.values.s4 }}>{head}</View>}
          ListHeaderComponentStyle={{ marginBottom: theme.values.s4 }}
          ListFooterComponent={
            listFooter ? <View style={{ marginTop: theme.values.s4 }}>{listFooter}</View> : undefined
          }
          initialNumToRender={15}
          windowSize={7}
        />
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: pad, gap: theme.values.s4 }}>
          {head}
        </ScrollView>
      )}
      {footer ? (
        <View
          style={{
            padding: pad,
            borderTopWidth: theme.values['border-width'],
            borderTopColor: theme.colors.rule,
          }}>
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
});

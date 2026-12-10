import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Text, useTheme } from '@munshi/ui';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** Line icons on Monoline's grid: 24 box, 1.5 stroke, square ends, so they sit with the mono type. */
function Icon({ name, color }: { name: string; color: string }) {
  const stroke = { stroke: color, strokeWidth: 1.5, fill: 'none', strokeLinecap: 'square' as const };
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      {name === 'index' ? (
        <>
          <Rect x={3.75} y={5.75} width={16.5} height={14.5} {...stroke} />
          <Path d="M3.75 10.25h16.5M8.25 3.75v3.5M15.75 3.75v3.5" {...stroke} />
          <Rect x={10.5} y={13.5} width={3} height={3} fill={color} />
        </>
      ) : name === 'things' ? (
        <Path d="M4 6.25h2M9 6.25h11M4 12h2M9 12h11M4 17.75h2M9 17.75h11" {...stroke} />
      ) : name === 'money' ? (
        <>
          <Rect x={3.75} y={6.75} width={16.5} height={10.5} {...stroke} />
          <Circle cx={12} cy={12} r={2.25} {...stroke} />
          <Path d="M6.75 9.75v4.5M17.25 9.75v4.5" {...stroke} />
        </>
      ) : (
        <>
          <Circle cx={12} cy={8.25} r={3.75} {...stroke} />
          <Path d="M4.75 20.25c.9-3.6 3.75-5.5 7.25-5.5s6.35 1.9 7.25 5.5" {...stroke} />
        </>
      )}
    </Svg>
  );
}

/**
 * The bottom tabs: an icon and a label per tab, the active one marked by a short accent bar on the top rule.
 * Sits above the phone's gesture or button bar instead of under it.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const c = theme.colors;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: c.background,
        borderTopWidth: theme.values['border-width'],
        borderTopColor: c.rule,
        paddingBottom: insets.bottom,
      }}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key]!;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? c.foreground : c.muted;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            testID={`tab-${route.name}`}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: theme.values['control-lg'] + theme.values.s2,
              alignItems: 'center',
              justifyContent: 'center',
              gap: theme.values.s1,
              paddingTop: theme.values.s2,
              paddingBottom: theme.values.s2,
              backgroundColor: pressed ? c.wash : 'transparent',
            })}>
            <View
              style={{
                position: 'absolute',
                top: -theme.values['border-width'],
                height: 2,
                width: 28,
                backgroundColor: focused ? c.accent : 'transparent',
              }}
            />
            <Icon name={route.name} color={color} />
            <Text variant="small" color={focused ? 'foreground' : 'muted'} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

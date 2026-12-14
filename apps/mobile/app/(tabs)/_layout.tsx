import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { TabBar } from '@/components/TabBar';
import { getKv, useDb } from '@/db';

export default function TabLayout() {
  const { t } = useTranslation();
  const { db } = useDb();

  if (!getKv<boolean>(db, 'onboarded')) return <Redirect href="/onboarding" />;

  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.today') }} />
      <Tabs.Screen name="things" options={{ title: t('tabs.things') }} />
      <Tabs.Screen name="money" options={{ title: t('tabs.money') }} />
      <Tabs.Screen name="you" options={{ title: t('tabs.you') }} />
    </Tabs>
  );
}

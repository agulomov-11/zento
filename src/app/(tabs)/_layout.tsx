import { Tabs } from 'expo-router';
import React from 'react';
import MainFrame from '@/components/MainFrame';
import TabBar, { TabId } from '@/components/TabBar';
import { colors } from '@/theme';
import { tr, useI18n } from '../../i18n';

/** TabBar identifikatori ↔ marshrut nomi (bosh sahifa — `index`) */
const toRoute = (id: TabId) => (id === 'home' ? 'index' : id);
const toTab = (route: string): TabId => (route === 'index' ? 'home' : (route as TabId));

export default function TabsLayout() {
  useI18n();
  return (
    <MainFrame>
      <Tabs
        backBehavior="initialRoute"
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
        tabBar={({ state, navigateToTab }) => (
          <TabBar
            tab={toTab(state.routes[state.index].name)}
            onChange={(id) => {
              const route = state.routes.find((r) => r.name === toRoute(id));
              if (route) navigateToTab(route.key);
            }}
          />
        )}
      >
        <Tabs.Screen name="index" options={{ title: tr('Bosh sahifa') }} />
        <Tabs.Screen name="trips" options={{ title: tr('Sayohatlarim') }} />
        <Tabs.Screen name="ai" options={{ title: tr('Zento AI') }} />
        <Tabs.Screen name="shop" options={{ title: tr('Xaridlar') }} />
        <Tabs.Screen name="profile" options={{ title: tr('Profil') }} />
      </Tabs>
    </MainFrame>
  );
}

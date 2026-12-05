import { Tabs } from 'expo-router';
import React from 'react';
import MainFrame from '@/components/MainFrame';
import TabBar, { TabId } from '@/components/TabBar';
import { colors } from '@/theme';

/** TabBar identifikatori ↔ marshrut nomi (bosh sahifa — `index`) */
const toRoute = (id: TabId) => (id === 'home' ? 'index' : id);
const toTab = (route: string): TabId => (route === 'index' ? 'home' : (route as TabId));

export default function TabsLayout() {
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
        <Tabs.Screen name="index" options={{ title: 'Bosh sahifa' }} />
        <Tabs.Screen name="trips" options={{ title: 'Sayohatlarim' }} />
        <Tabs.Screen name="ai" options={{ title: 'Zento AI' }} />
        <Tabs.Screen name="shop" options={{ title: 'Xaridlar' }} />
        <Tabs.Screen name="profile" options={{ title: 'Profil' }} />
      </Tabs>
    </MainFrame>
  );
}

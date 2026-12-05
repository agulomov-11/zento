import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Trip } from './src/types';
import { colors } from './src/theme';
import { applyPlan } from './src/planner';
import { AIAction } from './src/ai';
import { User } from './src/auth';
import { AppProviders, useChat, useSettings, useTrips } from './src/store';
import HomeScreen from './src/screens/HomeScreen';
import TripListScreen from './src/screens/TripListScreen';
import TripDetailScreen from './src/screens/TripDetailScreen';
import ShopScreen from './src/screens/ShopScreen';
import AIScreen from './src/screens/AIScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AuthScreen from './src/screens/AuthScreen';
import TripForm from './src/components/TripForm';
import TariffsSheet from './src/components/TariffsSheet';
import TabBar, { TabId } from './src/components/TabBar';
import ConfirmHost from './src/components/ConfirmHost';
import Splash from './src/components/Splash';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <AppShell />
        <ConfirmHost />
      </AppProviders>
    </SafeAreaProvider>
  );
}

type TripFormState = { open: boolean; trip: Trip | null; preset?: string };

/** Ekranlar orasidagi navigatsiya va umumiy oynalar (sayohat formasi, tariflar) */
function AppShell() {
  const { trips, loaded: tripsLoaded, getTrip, upsertTrip, removeTrip } = useTrips();
  const { settings, loaded: settingsLoaded, signedIn, patch, spendAI, signIn, continueAsGuest, goToLogin, signOut } = useSettings();
  const { messages, setMessages, clearChat } = useChat();

  const [tab, setTab] = useState<TabId>('home');
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<TripFormState>({ open: false, trip: null });
  const [tariffs, setTariffs] = useState<null | 'limit' | 'profile'>(null);
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);

  // Android "orqaga" tugmasi
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (openId) {
        setOpenId(null);
        return true;
      }
      if (tab !== 'home') {
        setTab('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [openId, tab]);

  const goHome = () => {
    setOpenId(null);
    setTab('home');
  };

  const newTrip = (preset?: string) => setForm({ open: true, trip: null, preset });
  const closeForm = () => setForm({ open: false, trip: null });

  const runAction = (a: AIAction): boolean => {
    if (a.type === 'openShop') {
      setTab('shop');
      return true;
    }
    if (a.type === 'newTrip') {
      newTrip(a.destination);
      return true;
    }
    const trip = getTrip(a.tripId);
    if (!trip) return false;
    upsertTrip(applyPlan(trip, a.date, a.items));
    return true;
  };

  const onSignedIn = (user: User, remember: boolean) => {
    signIn(user, remember);
    goHome();
  };

  const onSignOut = () => {
    signOut();
    clearChat();
    goHome();
  };

  // Kirgandan keyin, birinchi marta — tariflar bilan tanishtirish (holatdan kelib chiqadi, effekt shart emas)
  const tariffsReason = tariffs ?? (settings.onboarded ? null : 'welcome');

  if (splash || !tripsLoaded || !settingsLoaded) {
    return (
      <>
        <StatusBar style="light" />
        <Splash onDone={endSplash} />
      </>
    );
  }

  if (!signedIn) {
    return (
      <>
        <StatusBar style="light" />
        <AuthScreen onSignedIn={onSignedIn} onGuest={continueAsGuest} />
      </>
    );
  }

  const openTrip = getTrip(openId);

  const screen = () => {
    if (openTrip) {
      return (
        <TripDetailScreen
          key={openTrip.id}
          trip={openTrip}
          onBack={() => setOpenId(null)}
          onEdit={() => setForm({ open: true, trip: openTrip })}
          onDelete={() => {
            removeTrip(openTrip.id);
            setOpenId(null);
          }}
          onChange={upsertTrip}
        />
      );
    }
    switch (tab) {
      case 'trips':
        return <TripListScreen trips={trips} onOpen={setOpenId} onAdd={() => newTrip()} />;
      case 'ai':
        return (
          <AIScreen
            trips={trips}
            settings={settings}
            messages={messages}
            setMessages={setMessages}
            onSpend={spendAI}
            onLimit={() => setTariffs('limit')}
            onAction={runAction}
            locked={!settings.user}
            onLogin={goToLogin}
          />
        );
      case 'shop':
        return <ShopScreen trips={trips} departure={settings.departure} onDeparture={(d) => patch({ departure: d })} />;
      case 'profile':
        return (
          <ProfileScreen
            trips={trips}
            settings={settings}
            onChange={patch}
            onTariffs={() => setTariffs('profile')}
            onLogin={goToLogin}
            onSignOut={onSignOut}
          />
        );
      default:
        return (
          <HomeScreen
            trips={trips}
            settings={settings}
            onOpenTrip={setOpenId}
            onNewTrip={newTrip}
            onGoAI={() => setTab('ai')}
            onGoShop={() => setTab('shop')}
            onGoProfile={() => setTab('profile')}
          />
        );
    }
  };

  return (
    <>
      <StatusBar style="dark" />
      <SafeAreaView style={st.safe} edges={['top']}>
        <View style={st.body}>{screen()}</View>
        {!openTrip && <TabBar tab={tab} onChange={setTab} />}
      </SafeAreaView>
      <TripForm
        visible={form.open}
        defaultCurrency={settings.currency}
        initial={form.trip}
        preset={form.preset}
        onClose={closeForm}
        onSave={(t) => {
          upsertTrip(t);
          closeForm();
          setOpenId(t.id);
        }}
      />
      <TariffsSheet
        visible={tariffsReason !== null}
        reason={tariffsReason ?? 'profile'}
        current={settings.tier}
        onClose={() => {
          if (tariffsReason === 'welcome') patch({ onboarded: true });
          setTariffs(null);
        }}
      />
    </>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, backgroundColor: colors.bg },
});

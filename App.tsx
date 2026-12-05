import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Trip } from './src/types';
import { colors } from './src/theme';
import { loadTrips, saveTrips } from './src/storage';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, Settings } from './src/settings';
import { CurrencyContext } from './src/currency';
import { todayISO } from './src/utils';
import { applyPlan } from './src/planner';
import { AIAction, ChatMessage } from './src/ai';
import HomeScreen from './src/screens/HomeScreen';
import TripListScreen from './src/screens/TripListScreen';
import TripDetailScreen from './src/screens/TripDetailScreen';
import ShopScreen from './src/screens/ShopScreen';
import AIScreen from './src/screens/AIScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import TripForm from './src/components/TripForm';
import TariffsSheet from './src/components/TariffsSheet';
import TabBar, { TabId } from './src/components/TabBar';
import ConfirmHost from './src/components/ConfirmHost';
import Splash from './src/components/Splash';
import AuthScreen from './src/screens/AuthScreen';
import { User } from './src/auth';

export default function App() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<TabId>('home');
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<{ open: boolean; trip: Trip | null; preset?: string }>({ open: false, trip: null });
  const [tariffs, setTariffs] = useState<null | 'welcome' | 'limit' | 'profile'>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);
  const firstSave = useRef(true);
  const firstSettings = useRef(true);

  useEffect(() => {
    Promise.all([loadTrips(), loadSettings()]).then(([t, s]) => {
      setTrips(t);
      setSettings(s);
      setLoaded(true);
    });
  }, []);

  // Har o'zgarishda qurilmaga saqlash
  useEffect(() => {
    if (!loaded) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    saveTrips(trips);
  }, [trips, loaded]);

  useEffect(() => {
    if (!loaded) return;
    if (firstSettings.current) {
      firstSettings.current = false;
      return;
    }
    saveSettings(settings);
  }, [settings, loaded]);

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

  const upsert = (trip: Trip) => {
    const t = { ...trip, updatedAt: Date.now() };
    setTrips((prev) => (prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [...prev, t]));
  };

  const patch = (p: Partial<Settings>) => setSettings((s) => ({ ...s, ...p }));

  const spendAI = () =>
    setSettings((s) => {
      const today = todayISO();
      return { ...s, aiDate: today, aiUsed: (s.aiDate === today ? s.aiUsed : 0) + 1 };
    });

  const runAction = (a: AIAction): boolean => {
    if (a.type === 'openShop') {
      setTab('shop');
      return true;
    }
    if (a.type === 'newTrip') {
      setForm({ open: true, trip: null, preset: a.destination });
      return true;
    }
    const trip = trips.find((t) => t.id === a.tripId);
    if (!trip) return false;
    upsert(applyPlan(trip, a.date, a.items));
    return true;
  };

  const openTrip = trips.find((t) => t.id === openId) ?? null;

  const screen = () => {
    if (openTrip) {
      return (
        <TripDetailScreen
          key={openTrip.id}
          trip={openTrip}
          onBack={() => setOpenId(null)}
          onEdit={() => setForm({ open: true, trip: openTrip })}
          onDelete={() => {
            setTrips((prev) => prev.filter((t) => t.id !== openTrip.id));
            setOpenId(null);
          }}
          onChange={upsert}
        />
      );
    }
    switch (tab) {
      case 'trips':
        return <TripListScreen trips={trips} onOpen={setOpenId} onAdd={() => setForm({ open: true, trip: null })} />;
      case 'ai':
        return (
          <AIScreen
            trips={trips}
            settings={settings}
            messages={chat}
            setMessages={setChat}
            onSpend={spendAI}
            onLimit={() => setTariffs('limit')}
            onAction={runAction}
            locked={!settings.user}
            onLogin={() => patch({ guest: false })}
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
            onLogin={() => patch({ guest: false })}
            onSignOut={signOut}
          />
        );
      default:
        return (
          <HomeScreen
            trips={trips}
            settings={settings}
            onOpenTrip={setOpenId}
            onNewTrip={(d) => setForm({ open: true, trip: null, preset: d })}
            onGoAI={() => setTab('ai')}
            onGoShop={() => setTab('shop')}
            onGoProfile={() => setTab('profile')}
          />
        );
    }
  };

  const signedIn = !!settings.user || settings.guest;

  // Kirgandan keyin, birinchi marta — tariflar bilan tanishtirish
  useEffect(() => {
    if (loaded && !splash && signedIn && !settings.onboarded && tariffs === null) setTariffs('welcome');
  }, [loaded, splash, signedIn, settings.onboarded]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSignedIn = (user: User, remember: boolean) => {
    patch({ user, remember, guest: false, name: user.name });
    setTab('home');
    setOpenId(null);
  };
  const signOut = () => {
    patch({ user: null, guest: false });
    setChat([]);
    setOpenId(null);
    setTab('home');
  };

  if (splash || !loaded) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Splash onDone={endSplash} />
      </SafeAreaProvider>
    );
  }

  if (!signedIn) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AuthScreen onSignedIn={onSignedIn} onGuest={() => patch({ guest: true })} />
        <ConfirmHost />
      </SafeAreaProvider>
    );
  }

  return (
    <CurrencyContext.Provider value={settings.currency}>
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={st.safe} edges={['top']}>
        <View style={st.body}>
          {!loaded ? (
            <View style={st.center}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            screen()
          )}
        </View>
        {loaded && !openTrip && <TabBar tab={tab} onChange={setTab} />}
      </SafeAreaView>
      <TripForm
        visible={form.open}
        defaultCurrency={settings.currency}
        initial={form.trip}
        preset={form.preset}
        onClose={() => setForm({ open: false, trip: null })}
        onSave={(t) => {
          upsert(t);
          setForm({ open: false, trip: null });
          setOpenId(t.id);
        }}
      />
      <TariffsSheet
        visible={tariffs !== null}
        reason={tariffs ?? 'profile'}
        current={settings.tier}
        onClose={() => {
          if (tariffs === 'welcome') patch({ onboarded: true });
          setTariffs(null);
        }}
      />
      <ConfirmHost />
    </SafeAreaProvider>
    </CurrencyContext.Provider>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Trip } from './src/types';
import { colors } from './src/theme';
import { loadTrips, saveTrips } from './src/storage';
import TripListScreen from './src/screens/TripListScreen';
import TripDetailScreen from './src/screens/TripDetailScreen';
import TripForm from './src/components/TripForm';
import ConfirmHost from './src/components/ConfirmHost';

export default function App() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<{ open: boolean; trip: Trip | null }>({ open: false, trip: null });
  const firstSave = useRef(true);

  useEffect(() => {
    loadTrips().then((t) => {
      setTrips(t);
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

  // Android "orqaga" tugmasi
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (openId) {
        setOpenId(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [openId]);

  const upsert = (trip: Trip) => {
    const t = { ...trip, updatedAt: Date.now() };
    setTrips((prev) => (prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [...prev, t]));
  };

  const openTrip = trips.find((t) => t.id === openId) ?? null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <SafeAreaView style={st.safe} edges={['top']}>
        <View style={st.body}>
          {!loaded ? (
            <View style={st.center}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : openTrip ? (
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
          ) : (
            <TripListScreen trips={trips} onOpen={setOpenId} onAdd={() => setForm({ open: true, trip: null })} />
          )}
        </View>
      </SafeAreaView>
      <TripForm
        visible={form.open}
        initial={form.trip}
        onClose={() => setForm({ open: false, trip: null })}
        onSave={(t) => {
          upsert(t);
          setForm({ open: false, trip: null });
          setOpenId(t.id);
        }}
      />
      <ConfirmHost />
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  body: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

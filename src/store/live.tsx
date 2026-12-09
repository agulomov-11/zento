import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { RatesContext, Rates, setRates } from '../currency';
import { PriceTable, setPriceTable } from '../destinations/prices';
import { canCheckFlight, CHECK_ON_START, checkFlight, flightCheckDue } from '../flightRefresh';
import { fetchPriceTable, fetchRates, LiveCache, loadLive, saveLive } from '../live';
import { matchCity } from '../planner';
import { Trip } from '../types';
import { useDepartureCode, useSettings } from './settings';
import { useTrips } from './trips';

type LiveStore = {
  /** Joriy kurs (internetdan olingan bo'lsa) */
  rates: (Rates & { at: number }) | null;
  /** Narx jadvali internetdan oxirgi marta qachon olingan (ms) */
  pricesAt: number | null;
  refreshing: boolean;
  /** Kurs, narx jadvali va shu safar aviabileti narxini darhol yangilaydi */
  refreshNow: (trip?: Trip) => Promise<void>;
  /** Safar aviabileti narxini tekshiradi (oxirgi tekshiruv maxAge'dan eski bo'lsa) */
  checkTripFlight: (trip: Trip, maxAge: number) => Promise<void>;
};

const LiveContext = createContext<LiveStore | null>(null);

/** Ilova qaytib ochilganda (fondan) — shuncha vaqt o'tgan bo'lsa yangilanadi */
const RESUME_AFTER = 30 * 60_000;

/**
 * Ilova ochilganda (va fondan qaytganda) hamma narsani yangilaydi: Markaziy bank kursi, narx jadvali
 * (mehmonxona, ovqat, transport, viza) va kelgusi safarlarning aviabilet narxi. Oxirgi olingani
 * qurilmada saqlanadi — internet bo'lmasa ham oxirgi narxlar ko'rinadi.
 */
export function LiveProvider({ children }: { children: React.ReactNode }) {
  const { trips, loaded, patchTrip } = useTrips();
  const from = useDepartureCode();
  // Uchish aeroporti sozlamadan — u yuklanmaguncha aviabilet tekshirilmaydi (aks holda standart TAS bo'yicha)
  const settingsLoaded = useSettings().loaded;
  const [cache, setCache] = useState<LiveCache>({});
  const [version, setVersion] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const cacheRef = useRef<LiveCache>({});
  const lastRun = useRef(0);
  const busy = useRef(new Set<string>());
  const tripsRef = useRef(trips);
  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  const apply = useCallback((c: LiveCache) => {
    cacheRef.current = c;
    setRates(c.rates ?? null);
    setPriceTable(c.prices?.table ?? null);
    setCache(c);
    setVersion((v) => v + 1);
  }, []);

  const refreshData = useCallback(async () => {
    lastRun.current = Date.now();
    const [rates, table] = await Promise.all([fetchRates(), fetchPriceTable()]);
    if (!rates && !table) return;
    const at = Date.now();
    const next: LiveCache = {
      rates: rates ? { ...rates, at } : cacheRef.current.rates,
      prices: table ? { table: table as PriceTable, at } : cacheRef.current.prices,
    };
    apply(next);
    await saveLive(next);
  }, [apply]);

  const checkTripFlight = useCallback(
    async (trip: Trip, maxAge: number) => {
      const city = matchCity(trip.destination);
      if (!settingsLoaded || !city || busy.current.has(trip.id)) return;
      if (!canCheckFlight(trip, city, from) || !flightCheckDue(trip, maxAge, from)) return;
      busy.current.add(trip.id);
      try {
        const patch = await checkFlight(trip, city, from);
        // Shu orada foydalanuvchi narxni qo'lda kiritgan bo'lsa — tegmaymiz
        const now = tripsRef.current.find((t) => t.id === trip.id);
        if (patch && now && now.flightSource === trip.flightSource && now.startDate === trip.startDate) patchTrip(trip.id, patch);
      } finally {
        busy.current.delete(trip.id);
      }
    },
    [from, settingsLoaded, patchTrip],
  );

  const checkAllFlights = useCallback(async (maxAge: number) => {
    for (const t of tripsRef.current) await checkTripFlight(t, maxAge);
  }, [checkTripFlight]);

  const refreshNow = useCallback(
    async (trip?: Trip) => {
      setRefreshing(true);
      try {
        await Promise.all([refreshData(), trip ? checkTripFlight(trip, 0) : Promise.resolve()]);
      } finally {
        setRefreshing(false);
      }
    },
    [refreshData, checkTripFlight],
  );

  // Ochilganda: avval saqlangani, keyin internetdan
  useEffect(() => {
    let alive = true;
    loadLive().then((c) => {
      if (!alive) return;
      if (c.rates || c.prices) apply(c);
      refreshData();
    });
    return () => {
      alive = false;
    };
  }, [apply, refreshData]);

  // Sayohatlar yuklangach — kelgusi safarlarning aviabilet narxi
  useEffect(() => {
    if (loaded) checkAllFlights(CHECK_ON_START);
  }, [loaded, checkAllFlights]);

  // Fondan qaytganda
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active' || Date.now() - lastRun.current < RESUME_AFTER) return;
      refreshData();
      checkAllFlights(CHECK_ON_START);
    });
    return () => sub.remove();
  }, [refreshData, checkAllFlights]);

  const value = useMemo<LiveStore>(
    () => ({ rates: cache.rates ?? null, pricesAt: cache.prices?.at ?? null, refreshing, refreshNow, checkTripFlight }),
    [cache, refreshing, refreshNow, checkTripFlight],
  );

  return (
    <LiveContext.Provider value={value}>
      <RatesContext.Provider value={version}>{children}</RatesContext.Provider>
    </LiveContext.Provider>
  );
}

const NOOP: LiveStore = {
  rates: null,
  pricesAt: null,
  refreshing: false,
  refreshNow: async () => {},
  checkTripFlight: async () => {},
};

/** Provider tashqarisida (testlarda) — hech narsa yangilamaydi */
export function useLive(): LiveStore {
  return useContext(LiveContext) ?? NOOP;
}

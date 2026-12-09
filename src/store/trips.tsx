import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { loadTrips, saveTrips } from '../storage';
import { markDeleted } from '../sync';
import { Trip } from '../types';
import { usePersisted } from './usePersisted';

type TripsStore = {
  trips: Trip[];
  loaded: boolean;
  getTrip: (id: string | null | undefined) => Trip | null;
  /** Yangi sayohatni qo'shadi yoki mavjudini yangilaydi (updatedAt belgilanadi) */
  upsertTrip: (trip: Trip) => void;
  /** Sayohatning bir necha maydonini eng so'nggi holati ustiga yozadi (fonda kelgan yangilanishlar uchun) */
  patchTrip: (id: string, patch: Partial<Trip>) => void;
  removeTrip: (id: string) => void;
  /** Hamma sayohatlarni o'chiradi (hisob o'chirilganda yoki hisobdan chiqilganda) */
  clearTrips: () => void;
  /** Ro'yxatni butunlay almashtiradi (server bilan sinxronlashdan keyin) */
  replaceTrips: (trips: Trip[]) => void;
};

const TripsContext = createContext<TripsStore | null>(null);

export function TripsProvider({ children }: { children: React.ReactNode }) {
  const [trips, setTrips, loaded] = usePersisted<Trip[]>([], loadTrips, saveTrips);

  const upsertTrip = useCallback(
    (trip: Trip) => {
      const t = { ...trip, updatedAt: Date.now() };
      setTrips((prev) => (prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [...prev, t]));
    },
    [setTrips],
  );

  const patchTrip = useCallback(
    (id: string, patch: Partial<Trip>) =>
      setTrips((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: Date.now() } : x))),
    [setTrips],
  );

  const removeTrip = useCallback(
    (id: string) => {
      markDeleted(id); // boshqa qurilmalar ham bilsin (server ulangan bo'lsa)
      setTrips((prev) => prev.filter((t) => t.id !== id));
    },
    [setTrips],
  );
  const clearTrips = useCallback(() => setTrips([]), [setTrips]);
  const replaceTrips = useCallback((next: Trip[]) => setTrips(next), [setTrips]);

  const value = useMemo<TripsStore>(
    () => ({
      trips,
      loaded,
      getTrip: (id) => (id ? (trips.find((t) => t.id === id) ?? null) : null),
      upsertTrip,
      patchTrip,
      removeTrip,
      clearTrips,
      replaceTrips,
    }),
    [trips, loaded, upsertTrip, patchTrip, removeTrip, clearTrips, replaceTrips],
  );

  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}

export function useTrips(): TripsStore {
  const store = useContext(TripsContext);
  if (!store) throw new Error('useTrips TripsProvider ichida ishlatilishi kerak');
  return store;
}

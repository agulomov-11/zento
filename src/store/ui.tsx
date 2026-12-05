import { useRouter } from 'expo-router';
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import TariffsSheet from '../components/TariffsSheet';
import TripForm from '../components/TripForm';
import { Trip } from '../types';
import { useSettings } from './settings';
import { useTrips } from './trips';

type TariffsReason = 'limit' | 'profile';

type UIStore = {
  /** Yangi sayohat (ixtiyoriy shahar bilan) yoki mavjudini tahrirlash formasi */
  openTripForm: (opts?: { trip?: Trip; preset?: string }) => void;
  showTariffs: (reason: TariffsReason) => void;
};

const UIContext = createContext<UIStore | null>(null);

type FormState = { open: boolean; trip: Trip | null; preset?: string };

/**
 * Har qanday ekrandan ochiladigan umumiy oynalar: sayohat formasi va tariflar.
 * Yangi sayohat saqlanganda uning sahifasi ochiladi.
 */
export function UIProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { upsertTrip } = useTrips();
  const { settings, signedIn, patch } = useSettings();
  const [form, setForm] = useState<FormState>({ open: false, trip: null });
  const [tariffs, setTariffs] = useState<TariffsReason | null>(null);

  // Kirgandan keyin, birinchi marta — tariflar bilan tanishtirish (holatdan kelib chiqadi, effekt shart emas)
  const tariffsReason = tariffs ?? (signedIn && !settings.onboarded ? 'welcome' : null);

  const openTripForm = useCallback((opts?: { trip?: Trip; preset?: string }) => {
    setForm({ open: true, trip: opts?.trip ?? null, preset: opts?.preset });
  }, []);
  const value = useMemo<UIStore>(() => ({ openTripForm, showTariffs: setTariffs }), [openTripForm]);
  const closeForm = () => setForm({ open: false, trip: null });

  return (
    <UIContext.Provider value={value}>
      {children}
      <TripForm
        visible={form.open}
        defaultCurrency={settings.currency}
        initial={form.trip}
        preset={form.preset}
        onClose={closeForm}
        onSave={(t) => {
          upsertTrip(t);
          closeForm();
          // Tahrirlashda sahifa allaqachon ochiq
          if (!form.trip) router.push({ pathname: '/trip/[id]', params: { id: t.id } });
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
    </UIContext.Provider>
  );
}

export function useUI(): UIStore {
  const store = useContext(UIContext);
  if (!store) throw new Error('useUI UIProvider ichida ishlatilishi kerak');
  return store;
}

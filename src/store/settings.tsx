import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { User } from '../auth';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, Settings } from '../settings';
import { todayISO } from '../utils';
import { setLang } from '../i18n';
import { usePersisted } from './usePersisted';

type SettingsStore = {
  settings: Settings;
  loaded: boolean;
  /** Hisob bilan kirgan yoki mehmon sifatida davom etayotgan */
  signedIn: boolean;
  patch: (p: Partial<Settings>) => void;
  /** Bugungi AI savollar hisobiga bittasini qo'shadi */
  spendAI: () => void;
  signIn: (user: User, remember: boolean) => void;
  continueAsGuest: () => void;
  /** Mehmon rejimidan kirish ekraniga qaytish */
  goToLogin: () => void;
  signOut: () => void;
};

const SettingsContext = createContext<SettingsStore | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings, loaded] = usePersisted<Settings>(DEFAULT_SETTINGS, loadSettings, saveSettings);

  const patch = useCallback(
    (p: Partial<Settings>) => {
      // Til darhol almashadi (saqlash — keyin)
      if (p.lang) setLang(p.lang);
      setSettings((s) => ({ ...s, ...p }));
    },
    [setSettings],
  );

  const spendAI = useCallback(
    () =>
      setSettings((s) => {
        const today = todayISO();
        return { ...s, aiDate: today, aiUsed: (s.aiDate === today ? s.aiUsed : 0) + 1 };
      }),
    [setSettings],
  );

  // Barqaror havola: sinxronlash effektlari har sozlama o'zgarishida qayta ishga tushmasin
  const signOut = useCallback(() => patch({ user: null, guest: false }), [patch]);

  const value = useMemo<SettingsStore>(
    () => ({
      settings,
      loaded,
      signedIn: !!settings.user || settings.guest,
      patch,
      spendAI,
      signIn: (user, remember) => patch({ user, remember, guest: false, name: user.name }),
      continueAsGuest: () => patch({ guest: true }),
      goToLogin: () => patch({ guest: false }),
      signOut,
    }),
    [settings, loaded, patch, spendAI, signOut],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsStore {
  const store = useContext(SettingsContext);
  if (!store) throw new Error('useSettings SettingsProvider ichida ishlatilishi kerak');
  return store;
}

/** "Namoz vaqtlari" sozlamasi yoqilganmi (provayder bo'lmasa — yo'q) */
export function usePrayersSetting(): boolean {
  return useContext(SettingsContext)?.settings.prayers ?? false;
}

/** Uchish aeroporti kodi (sozlamalardan); provayder bo'lmasa (masalan, testda) — Toshkent */
export function useDepartureCode(): string {
  return useContext(SettingsContext)?.settings.departure ?? 'TAS';
}

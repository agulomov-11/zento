import React from 'react';
import { CurrencyContext } from '../currency';
import { ChatProvider, useChat } from './chat';
import { LiveProvider, useLive } from './live';
import { SettingsProvider, useSettings } from './settings';
import { TripSync } from './sync';
import { TripsProvider, useTrips } from './trips';

export { useChat, useLive, useSettings, useTrips };

/** Joriy valyuta — profil sozlamasidan */
function CurrencyFromSettings({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  return <CurrencyContext.Provider value={settings.currency}>{children}</CurrencyContext.Provider>;
}

/** Ilovaning barcha holat do'konlari: sayohatlar, sozlamalar (hisob ham), kurs va narxlar, AI suhbati */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <TripsProvider>
        <TripSync />
        <LiveProvider>
          <ChatProvider>
            <CurrencyFromSettings>{children}</CurrencyFromSettings>
          </ChatProvider>
        </LiveProvider>
      </TripsProvider>
    </SettingsProvider>
  );
}

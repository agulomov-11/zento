import React from 'react';
import { CurrencyContext } from '../currency';
import { ChatProvider, useChat } from './chat';
import { SettingsProvider, useSettings } from './settings';
import { TripsProvider, useTrips } from './trips';

export { useChat, useSettings, useTrips };

/** Joriy valyuta — profil sozlamasidan */
function CurrencyFromSettings({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  return <CurrencyContext.Provider value={settings.currency}>{children}</CurrencyContext.Provider>;
}

/** Ilovaning barcha holat do'konlari: sayohatlar, sozlamalar (hisob ham), AI suhbati */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <TripsProvider>
        <ChatProvider>
          <CurrencyFromSettings>{children}</CurrencyFromSettings>
        </ChatProvider>
      </TripsProvider>
    </SettingsProvider>
  );
}

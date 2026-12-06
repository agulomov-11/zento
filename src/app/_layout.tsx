import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ConfirmHost from '@/components/ConfirmHost';
import Splash from '@/components/Splash';
import ErrorScreen from '@/components/ErrorScreen';
import { AppProviders, useSettings, useTrips } from '@/store';
import { UIProvider } from '@/store/ui';
import { colors } from '@/theme';

// Web: Google/Apple oynasi shu sahifaga qaytsa — natijani asosiy oynaga uzatib, o'zi yopiladi
WebBrowser.maybeCompleteAuthSession();

/** Kutilmagan xatoda — tushunarli ekran va "Qayta urinish" (Expo Router shu nomdagi eksportni ishlatadi) */
export { ErrorScreen as ErrorBoundary };

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <RootNavigator />
        <ConfirmHost />
      </AppProviders>
    </SafeAreaProvider>
  );
}

/**
 * Ochilish animatsiyasi va ma'lumotlar yuklanguncha — splash.
 * Keyin: hisobga kirmagan bo'lsa faqat kirish ekrani, kirgan bo'lsa — asosiy bo'limlar.
 */
function RootNavigator() {
  const { loaded: settingsLoaded, signedIn } = useSettings();
  const { loaded: tripsLoaded } = useTrips();
  const [splash, setSplash] = useState(true);
  const endSplash = useCallback(() => setSplash(false), []);

  if (splash || !settingsLoaded || !tripsLoaded) {
    return (
      <>
        <StatusBar style="light" />
        <Splash onDone={endSplash} />
      </>
    );
  }

  return (
    <UIProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="trip/[id]" />
          <Stack.Screen name="settings" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack>
    </UIProvider>
  );
}

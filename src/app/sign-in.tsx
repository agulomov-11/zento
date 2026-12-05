import { StatusBar } from 'expo-status-bar';
import React from 'react';
import AuthScreen from '@/screens/AuthScreen';
import { useSettings } from '@/store';

export default function SignInRoute() {
  const { signIn, continueAsGuest, patch } = useSettings();
  // Kirgandan keyin Stack.Protected o'zi asosiy bo'limga o'tkazadi
  return (
    <>
      <StatusBar style="light" />
      <AuthScreen onSignedIn={signIn} onGuest={continueAsGuest} onLang={(lang) => patch({ lang })} />
    </>
  );
}

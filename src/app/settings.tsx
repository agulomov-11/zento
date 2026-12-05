import { useRouter } from 'expo-router';
import React from 'react';
import MainFrame from '@/components/MainFrame';
import SettingsScreen from '@/screens/SettingsScreen';
import { useChat, useSettings } from '@/store';

export default function SettingsRoute() {
  const router = useRouter();
  const { settings, patch, goToLogin, signOut } = useSettings();
  const { clearChat } = useChat();
  return (
    <MainFrame>
      <SettingsScreen
        settings={settings}
        onChange={patch}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
        onLogin={goToLogin}
        onSignOut={() => {
          // Stack.Protected kirish ekraniga o'zi qaytaradi
          signOut();
          clearChat();
        }}
      />
    </MainFrame>
  );
}

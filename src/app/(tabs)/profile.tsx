import React from 'react';
import ProfileScreen from '@/screens/ProfileScreen';
import { useChat, useSettings, useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function ProfileRoute() {
  const { trips } = useTrips();
  const { settings, patch, goToLogin, signOut } = useSettings();
  const { clearChat } = useChat();
  const { showTariffs } = useUI();
  return (
    <ProfileScreen
      trips={trips}
      settings={settings}
      onChange={patch}
      onTariffs={() => showTariffs('profile')}
      onLogin={goToLogin}
      onSignOut={() => {
        // Stack.Protected kirish ekraniga o'zi qaytaradi
        signOut();
        clearChat();
      }}
    />
  );
}

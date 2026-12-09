import { useRouter } from 'expo-router';
import React from 'react';
import { FocusTop } from '@/hooks/useScrollTop';
import ProfileScreen from '@/screens/ProfileScreen';
import { useSettings, useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function ProfileRoute() {
  const router = useRouter();
  const { trips } = useTrips();
  const { settings, patch, goToLogin } = useSettings();
  const { showTariffs } = useUI();
  return (
    <FocusTop>
      <ProfileScreen
        trips={trips}
        settings={settings}
        onChange={patch}
        onTariffs={() => showTariffs('profile')}
        onSettings={() => router.push('/settings')}
        onLogin={goToLogin}
      />
    </FocusTop>
  );
}

import { useRouter } from 'expo-router';
import React from 'react';
import { FocusTop } from '@/hooks/useScrollTop';
import HomeScreen from '@/screens/HomeScreen';
import { useSettings, useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function HomeRoute() {
  const router = useRouter();
  const { trips } = useTrips();
  const { settings } = useSettings();
  const { openTripForm } = useUI();
  return (
    <FocusTop>
      <HomeScreen
        trips={trips}
        settings={settings}
        onOpenTrip={(id) => router.push({ pathname: '/trip/[id]', params: { id } })}
        onNewTrip={(preset) => openTripForm({ preset })}
        onGoAI={() => router.navigate('/ai')}
        onGoShop={() => router.navigate('/shop')}
        onGoProfile={() => router.navigate('/profile')}
      />
    </FocusTop>
  );
}

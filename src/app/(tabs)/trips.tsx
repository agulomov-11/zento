import { useRouter } from 'expo-router';
import React from 'react';
import { FocusTop } from '@/hooks/useScrollTop';
import TripListScreen from '@/screens/TripListScreen';
import { useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function TripsRoute() {
  const router = useRouter();
  const { trips } = useTrips();
  const { openTripForm } = useUI();
  return (
    <FocusTop>
      <TripListScreen trips={trips} onOpen={(id) => router.push({ pathname: '/trip/[id]', params: { id } })} onAdd={() => openTripForm()} />
    </FocusTop>
  );
}

import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import MainFrame from '@/components/MainFrame';
import TripDetailScreen from '@/screens/TripDetailScreen';
import { useTrips } from '@/store';
import { useUI } from '@/store/ui';

export default function TripRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getTrip, upsertTrip, removeTrip } = useTrips();
  const { openTripForm } = useUI();
  const [deleted, setDeleted] = useState(false);
  const trip = getTrip(id);

  // Havola orqali (masalan, vebda) mavjud bo'lmagan sayohat ochilsa — bosh sahifaga
  if (!trip) return deleted ? null : <Redirect href="/" />;

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <MainFrame>
      <TripDetailScreen
        key={trip.id}
        trip={trip}
        onBack={back}
        onEdit={() => openTripForm({ trip })}
        onDelete={() => {
          setDeleted(true);
          removeTrip(trip.id);
          back();
        }}
        onChange={upsertTrip}
      />
    </MainFrame>
  );
}

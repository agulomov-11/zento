import React from 'react';
import { FocusTop } from '@/hooks/useScrollTop';
import ShopScreen from '@/screens/ShopScreen';
import { useSettings, useTrips } from '@/store';

export default function ShopRoute() {
  const { trips } = useTrips();
  const { settings, patch } = useSettings();
  return (
    <FocusTop>
      <ShopScreen trips={trips} departure={settings.departure} onDeparture={(departure) => patch({ departure })} />
    </FocusTop>
  );
}

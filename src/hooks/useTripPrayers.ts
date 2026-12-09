import { useEffect, useRef } from 'react';
import { City } from '../destinations/types';
import { loadTripPrayers, prayerKey, TripPrayers, tripPrayerTimes } from '../prayer';
import { Trip } from '../types';
import { todayISO } from '../utils';

/**
 * Safar ochilganda namoz vaqtlarini internetdan yuklab, safarga saqlaydi (keyin internetsiz ham bor).
 * Yuklanmasa — saqlanmaydi (keyingi ochilishda yana urinadi), ekranda esa hisoblangani ko'rinadi.
 * Qaytaradi: ko'rsatish uchun vaqtlar (saqlangan yoki hisoblangan).
 */
export function useTripPrayers(trip: Trip, city: City | null, enabled: boolean, onChange: (t: Trip) => void): TripPrayers | null {
  const latest = useRef(trip);
  const save = useRef(onChange);
  useEffect(() => {
    latest.current = trip;
    save.current = onChange;
  });
  const key = city && enabled ? prayerKey(trip, city) : null;
  const stale = !!key && trip.prayers?.key !== key && trip.endDate >= todayISO();

  useEffect(() => {
    if (!stale || !city) return;
    let alive = true;
    loadTripPrayers(latest.current, city).then((p) => {
      // Faqat internetdan to'liq yuklangani saqlanadi; yuklash paytida safar o'zgargan bo'lsa — eng so'nggisiga
      if (alive && p.source === 'aladhan' && prayerKey(latest.current, city) === p.key) {
        save.current({ ...latest.current, prayers: p });
      }
    });
    return () => {
      alive = false;
    };
  }, [stale, key, city]);

  return city && enabled ? tripPrayerTimes(trip, city) : null;
}

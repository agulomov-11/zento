import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import type { FlightQuery, FlightResult } from '../flights';
import { AppProviders, useTrips } from '../store';
import { Trip } from '../types';

// Server o'rniga: har so'rovda qaysi aeroportdan qidirilgani yoziladi
const queries: string[] = [];
jest.mock('../flights', () => {
  const actual = jest.requireActual<typeof import('../flights')>('../flights');
  return {
    ...actual,
    searchFlights: (q: FlightQuery): Promise<FlightResult> => {
      queries.push(q.from);
      const [f] = actual.sampleFlights(q);
      return Promise.resolve({ flights: [{ ...f, id: `TK1-${q.depart}T10:00`, price: q.from === 'SKD' ? 410 : 300 }], sample: false });
    },
  };
});

// Sozlamalar sayohatlardan keyin yuklanadi (telefonda shunday bo'lishi mumkin)
jest.mock('../settings', () => {
  const actual = jest.requireActual<typeof import('../settings')>('../settings');
  return {
    ...actual,
    loadSettings: async () => {
      await new Promise((r) => setTimeout(r, 30));
      return actual.loadSettings();
    },
  };
});

const trip: Trip = {
  id: 'a',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2099-03-12',
  endDate: '2099-03-15',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};

const wrapper = ({ children }: { children: React.ReactNode }) => <AppProviders>{children}</AppProviders>;

describe('ilova ochilganda aviabilet narxi', () => {
  beforeEach(async () => {
    queries.length = 0;
    await AsyncStorage.clear();
  });

  it('sozlamadagi aeroportdan tekshiriladi (sozlama yuklanmasdan standart TAS bilan emas)', async () => {
    await AsyncStorage.setItem('zento.trips.v1', JSON.stringify([trip]));
    await AsyncStorage.setItem('zento.settings.v1', JSON.stringify({ departure: 'SKD' }));
    const { result } = await renderHook(useTrips, { wrapper });
    await waitFor(() => expect(result.current.trips[0]?.flightPrice).toBe(410));
    expect(queries).toEqual(['SKD']);
    expect(result.current.trips[0]).toMatchObject({ flightSource: 'auto', flightFrom: 'SKD' });
  });

  it("qo'lda kiritilgan narxga tegmaydi", async () => {
    await AsyncStorage.setItem('zento.trips.v1', JSON.stringify([{ ...trip, flightPrice: 999, flightSource: 'manual' }]));
    const { result } = await renderHook(useTrips, { wrapper });
    await waitFor(() => expect(result.current.loaded).toBe(true));
    await new Promise((r) => setTimeout(r, 50));
    expect(queries).toEqual([]);
    expect(result.current.trips[0].flightPrice).toBe(999);
  });
});

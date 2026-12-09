import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook, waitFor } from '@testing-library/react-native';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { useTripPrayers } from '../hooks/useTripPrayers';
import { Trip } from '../types';

const makka = CITIES.find((c) => c.id === 'makka') as City;
const trip: Trip = {
  id: 'p',
  name: 'Umra',
  destination: 'Makka',
  startDate: '2027-01-02',
  endDate: '2027-01-04',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};
const month = {
  data: Array.from({ length: 31 }, (_, i) => ({
    timings: {
      Fajr: '05:40 (+03)',
      Sunrise: '07:00 (+03)',
      Dhuhr: '12:27 (+03)',
      Asr: '15:33 (+03)',
      Maghrib: '17:55 (+03)',
      Isha: '19:25 (+03)',
    },
    date: { gregorian: { date: `${String(i + 1).padStart(2, '0')}-01-2027` } },
  })),
};
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('useTripPrayers', () => {
  it('internetdan yuklab safarga saqlaydi', async () => {
    globalThis.fetch = jest.fn(async () => ({ ok: true, json: async () => month })) as unknown as typeof fetch;
    const onChange = jest.fn();
    const { result } = await renderHook(() => useTripPrayers(trip, makka, true, onChange));
    expect(result.current?.source).toBe('calc'); // yuklanguncha — hisoblangan
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    const saved = (onChange.mock.calls[0][0] as Trip).prayers!;
    expect(saved.source).toBe('aladhan');
    expect(saved.days['2027-01-03'][2]).toBe('12:27');
  });

  it('internet yo‘q — saqlamaydi, hisoblanganini ko‘rsatadi', async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    const onChange = jest.fn();
    const { result } = await renderHook(() => useTripPrayers(trip, makka, true, onChange));
    await waitFor(() => expect(globalThis.fetch).toHaveBeenCalled());
    expect(onChange).not.toHaveBeenCalled();
    expect(Object.keys(result.current!.days)).toHaveLength(3);
  });

  it('o‘chirilgan bo‘lsa — hech narsa qilmaydi', async () => {
    globalThis.fetch = jest.fn() as unknown as typeof fetch;
    const { result } = await renderHook(() => useTripPrayers(trip, makka, false, jest.fn()));
    expect(result.current).toBeNull();
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });
});

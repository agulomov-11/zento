import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { airportFor, PLACE_GEO } from '../destinations/geo';
import { regionOf } from '../planner';

const city = CITIES.find((c) => c.id === 'makka')!;
const place = (id: string) => city.places.find((p) => p.id === id)!;

describe('Makka va Madina', () => {
  it('Madina joylari Madina guruhida, Makka joylari Makka guruhida', () => {
    for (const id of ['mak-nabawi', 'mak-quba', 'mak-ghamama', 'mak-sabaa', 'mak-miqat']) {
      expect([id, regionOf(city, place(id).area)]).toEqual([id, 1]);
    }
    for (const id of ['mak-haram', 'mak-taneem', 'mak-hira']) {
      expect([id, regionOf(city, place(id).area)]).toEqual([id, 0]);
    }
  });

  it('yangi joylar koordinatasi o‘z shahri yonida', () => {
    const near = (id: string, [lat, lon]: [number, number]) => {
      const [a, b] = PLACE_GEO[id];
      return Math.hypot(a - lat, b - lon) < 0.25;
    };
    expect(near('mak-miqat', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-sabaa', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-ghamama', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-taneem', PLACE_GEO['mak-haram'])).toBe(true);
  });

  it('har guruhning o‘z aeroporti: Makka — JED, Madina — MED', () => {
    expect(airportFor('makka', 0)?.code).toBe('JED');
    expect(airportFor('makka', 1)?.code).toBe('MED');
    expect(airportFor('istanbul', 1)?.code).toBe('IST');
  });
});

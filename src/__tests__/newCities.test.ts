import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { PLACE_GEO } from '../destinations/geo';
import { cityPrices } from '../destinations/prices';
import { daysNeeded } from '../daysNeeded';
import { matchCity } from '../planner';
import { quickPlan } from '../quickPlan';
import { transferOptions } from '../transfers';
import { Trip } from '../types';

const base: Trip = {
  id: 't',
  name: 'S',
  destination: '',
  startDate: '2027-05-01',
  endDate: '2027-05-05',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};

describe('Yangi shaharlar', () => {
  it.each([
    ['Tashkent', 'toshkent', 'uz'],
    ['Kapadokya', 'kapadokiya', 'tr'],
    ['Trabzon', 'trabzon', 'tr'],
    ['Abu Dhabi', 'abudabi', 'ae'],
    ['Doha', 'doha', 'qa'],
    ['Cairo', 'qohira', 'eg'],
    ['Hurghada', 'hurgada', 'eg'],
    ['Kazan', 'qozon', 'ru'],
    ['Piter', 'sanktpeterburg', 'ru'],
    ['Bishkek', 'bishkek', 'kg'],
    ['Issyk-Kul', 'issiqkol', 'kg'],
  ])('%s: topiladi, narxi va hamma joy koordinatasi bor', (name, id, country) => {
    const city = matchCity(name)!;
    expect(city.id).toBe(id);
    expect(cityPrices(id).country).toBe(country);
    const sights = city.places.filter((p) => p.kind !== 'ovqat');
    expect(sights.every((p) => PLACE_GEO[p.id])).toBe(true);
    expect(sights.every((p) => p.desc)).toBe(true);
    // Har hududda ovqatlanish joyi bor
    for (const a of city.areas.filter((x) => x !== 'Atrof')) expect(city.places.some((p) => p.kind === 'ovqat' && p.area === a)).toBe(true);
    const d = daysNeeded(city);
    expect(d.min).toBeGreaterThanOrEqual(1);
  });

  it('bir bosishda reja: har kunga joy', () => {
    for (const destination of [
      'Toshkent',
      'Kapadokiya',
      'Trabzon',
      'Abu-Dabi',
      'Doha',
      'Qohira',
      "Hurg'ada",
      'Qozon',
      'Sankt-Peterburg',
      'Bishkek',
      "Issiqko'l",
    ]) {
      const t = quickPlan({ ...base, destination });
      expect(new Set(t.activities.map((a) => a.date)).size).toBeGreaterThanOrEqual(3);
      expect(t.hotelArea).toBeTruthy();
    }
  });

  it('shaharlararo yo‘l bazada: Toshkent–Samarqand poyezdi, Istanbul–Kapadokiya', () => {
    expect(transferOptions({ city: 'toshkent' }, { city: 'samarqand' })[0].name).toBe('Afrosiyob');
    expect(transferOptions({ city: 'kapadokiya' }, { city: 'istanbul' }).some((o) => o.mode === 'bus')).toBe(true);
    expect(transferOptions({ city: 'dubai' }, { city: 'abudabi' })[0].mode).toBe('bus');
    expect(CITIES.filter((c) => c.id === 'toshkent')).toHaveLength(1);
  });
});

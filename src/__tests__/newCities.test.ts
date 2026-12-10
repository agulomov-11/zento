import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { PLACE_GEO } from '../destinations/geo';
import { cityPrices } from '../destinations/prices';
import prices from '../../data/prices.json';
import { EN } from '../i18n/en';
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
    ['Bali', 'bali', 'id'],
    ['Phuket', 'phuket', 'th'],
    ['Shahrisabz', 'shahrisabz', 'uz'],
    ['Termez', 'termiz', 'uz'],
    ['Fergana', 'fargona', 'uz'],
    ['Nukus', 'nukus', 'uz'],
    ['Singapore', 'singapur', 'sg'],
    ['Tokyo', 'tokio', 'jp'],
    ['Maldives', 'maldiv', 'mv'],
    ['Muscat', 'maskat', 'om'],
    ['Nha Trang', 'nyachang', 'vn'],
    ['Jeddah', 'jidda', 'sa'],
    ['Batumi', 'batumi', 'ge'],
    ['Turkistan', 'turkiston', 'kz'],
    ['Sharjah', 'shorja', 'ae'],
    ['Alanya', 'alanya', 'tr'],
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
      'Jidda',
      'Batumi',
      'Turkiston',
      'Shorja',
      'Alanya',
      'Singapur',
      'Tokio',
      'Maldiv',
      'Maskat',
      'Nyachang',
      'Shahrisabz',
      'Termiz',
      "Farg'ona",
      'Nukus',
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

  it('yo‘llar jadvali: ikkala shahar bazada, tur to‘g‘ri, nomi tarjima qilingan', () => {
    const ids = new Set(CITIES.map((c) => c.id));
    // Brend nomlari (poyezd/kompaniya) tarjima qilinmaydi
    const brands = new Set(['Haramayn', 'SAPTCO', 'Afrosiyob', 'Sharq', 'Eurostar', 'TGV']);
    for (const [key, list] of Object.entries(prices.routes)) {
      const [a, b] = key.split('-');
      expect([key, ids.has(a) || a === 'madina', ids.has(b) || b === 'madina']).toEqual([key, true, true]);
      for (const r of list) {
        expect(['train', 'bus', 'flight', 'car']).toContain(r[0]);
        if (r[1]) expect([r[1], r[1] in EN || brands.has(String(r[1]))]).toEqual([r[1], true]);
      }
    }
  });
});

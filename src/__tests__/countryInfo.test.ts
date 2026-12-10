import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { COUNTRY_INFO, tripCountries } from '../countryInfo';
import { cityPrices } from '../destinations/prices';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id)!;
const base: Trip = {
  id: 't',
  name: 'S',
  destination: 'Istanbul',
  startDate: '2027-05-01',
  endDate: '2027-05-08',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};

describe('Davlat ma’lumotlari', () => {
  it('har shahar davlati uchun ma’lumot bor: valyuta, SIM, favqulodda raqam', () => {
    for (const c of CITIES) {
      const info = COUNTRY_INFO[c.id === 'makka' ? 'sa' : cityPrices(c.id).country];
      expect(info).toBeTruthy();
      expect(info.currency).toMatch(/^[A-Z]{3}$/);
      expect(info.emergency.length).toBeGreaterThan(0);
      expect(info.sim).toBeTruthy();
    }
  });

  it('ko‘p shaharli safar: har davlat bir marta, O‘zbekiston ko‘rsatilmaydi', () => {
    const t = {
      ...base,
      stops: [
        { city: 'istanbul', nights: 3 },
        { city: 'antalya', nights: 2 },
        { city: 'dubai', nights: 2 },
      ],
    };
    expect(tripCountries(t, city('istanbul')).map((c) => c.code)).toEqual(['tr', 'ae']);
    expect(tripCountries({ ...base, destination: 'Samarqand' }, city('samarqand'))).toEqual([]);
    expect(tripCountries({ ...base, destination: 'Makka va Madina' }, city('makka')).map((c) => c.code)).toEqual(['sa']);
    expect(tripCountries(t, city('istanbul'))[1].visa).toBeTruthy();
  });
});

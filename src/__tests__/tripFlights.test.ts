import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { canCheckFlight } from '../flightRefresh';
import { estimateFlightUsd, searchLink } from '../flights';
import { tripBookings } from '../overview';
import { tripCost } from '../tripCost';
import { legLink, tripFlight } from '../tripFlights';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const base: Trip = {
  id: 't',
  name: 'Safar',
  destination: 'Istanbul',
  startDate: '2027-05-01',
  endDate: '2027-05-08',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 2,
};

describe('uydan va uyga reys', () => {
  it('bitta shahar — borish-qaytish, narx avvalgidek', () => {
    const f = tripFlight(base, city('istanbul'), 'TAS')!;
    expect(f.openJaw).toBe(false);
    expect(f.usd).toBe(estimateFlightUsd('TAS', city('istanbul')));
    expect([f.out.to, f.back.from]).toEqual(['IST', 'IST']);
  });

  it('Istanbul → Dubai: borish Istanbulga, qaytish Dubaydan (open-jaw)', () => {
    const trip = {
      ...base,
      stops: [
        { city: 'istanbul', nights: 4 },
        { city: 'dubai', nights: 3 },
      ],
    };
    const f = tripFlight(trip, city('istanbul'), 'TAS')!;
    expect(f.openJaw).toBe(true);
    expect(f.out).toMatchObject({ from: 'TAS', to: 'IST', date: '2027-05-01', toName: 'Istanbul' });
    expect(f.back).toMatchObject({ from: 'DXB', to: 'TAS', date: '2027-05-08', fromName: 'Dubay' });
    expect(f.usd).toBe(estimateFlightUsd('TAS', city('istanbul')) / 2 + estimateFlightUsd('TAS', city('dubai')) / 2);
    expect(legLink(f.back, 2)).toBe(searchLink('DXB', 'TAS', '2027-05-08', '', 2));
    const c = tripCost(trip, city('istanbul'), 'TAS')!;
    expect(c.openJaw).toBe(true);
    expect(c.flightEach).toBe(f.usd);
    // Borish-qaytish qidiruvi to'g'ri kelmaydi — narx avtomatik yangilanmaydi
    expect(canCheckFlight(trip, city('istanbul'), 'TAS', '2027-01-01')).toBe(false);
    expect(canCheckFlight(base, city('istanbul'), 'TAS', '2027-01-01')).toBe(true);
  });

  it('o‘sha shaharga qaytib kelinsa — oddiy borish-qaytish', () => {
    const trip = {
      ...base,
      stops: [
        { city: 'istanbul', nights: 3 },
        { city: 'antalya', nights: 2 },
        { city: 'istanbul', nights: 2 },
      ],
    };
    expect(tripFlight(trip, city('istanbul'), 'TAS')?.openJaw).toBe(false);
  });

  it('uyda boshlanib, boshqa shahardan qaytilsa — faqat qaytish bileti', () => {
    const trip = {
      ...base,
      destination: 'Samarqand',
      stops: [
        { city: 'samarqand', nights: 3 },
        { city: 'xiva', nights: 3 },
      ],
    };
    const f = tripFlight(trip, city('samarqand'), 'SKD')!;
    expect(f.openJaw).toBe(true);
    expect(f.out.usd).toBe(0);
    expect(f.back.from).toBe('UGC');
    expect(tripFlight({ ...trip, stops: undefined }, city('samarqand'), 'SKD')).toBeNull();
    const b = tripBookings(trip, city('samarqand'), 'SKD');
    expect(b.filter((x) => x.kind === 'flight').map((x) => x.id)).toEqual(['flight-back']);
  });
});

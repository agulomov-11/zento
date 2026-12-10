import { afterEach, describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { BUNDLED_PRICES, parsePriceTable, routeOptions, setPriceTable } from '../destinations/prices';
import { City } from '../destinations/types';
import { tripBookings } from '../overview';
import { tripCost } from '../tripCost';
import { transferLink, tripTransfers } from '../transfers';
import { sanitizeTrip } from '../tripSchema';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;

const base: Trip = {
  id: 't',
  name: 'Ipak yo‘li',
  destination: 'Samarqand',
  startDate: '2027-04-01',
  endDate: '2027-04-07', // 6 kecha
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 2,
  stops: [
    { city: 'samarqand', nights: 3 },
    { city: 'buxoro', nights: 2 },
    { city: 'xiva', nights: 1 },
  ],
};

afterEach(() => setPriceTable(null));

describe('shaharlararo yo‘llar bazasi', () => {
  it('ikki tomonga ham topiladi; birinchisi — tavsiya', () => {
    expect(routeOptions('samarqand', 'buxoro')[0]).toMatchObject({ mode: 'train', name: 'Afrosiyob', min: 100 });
    expect(routeOptions('buxoro', 'samarqand')).toEqual(routeOptions('samarqand', 'buxoro'));
    expect(routeOptions('seul', 'dubai')).toEqual([]);
  });

  it('internetdan kelgan jadvalda noto‘g‘ri variant va https bo‘lmagan havola tashlanadi', () => {
    const t = parsePriceTable(
      {
        updated: '2027-01-01',
        routes: {
          'samarqand-buxoro': [
            ['ship', 'x', 60, 5, ''],
            ['train', 'Afrosiyob', 95, 18, 'javascript:alert(1)'],
            ['bus', 'Avtobus', 5, 3, ''],
          ],
          'a-b': [['car', '', 'uzoq', 1, '']],
        },
      },
      BUNDLED_PRICES,
    )!;
    expect(t.routes['samarqand-buxoro']).toEqual([{ mode: 'train', name: 'Afrosiyob', min: 95, usd: 18, url: '' }]);
    expect(t.routes['a-b']).toBeUndefined();
    expect(t.routes['istanbul-antalya']).toEqual(BUNDLED_PRICES.routes['istanbul-antalya']);
  });
});

describe('safardagi yo‘llar', () => {
  it('har o‘tish kunida: tavsiya qilingani yoki tanlangani', () => {
    const t = tripTransfers(base, city('samarqand'));
    expect(t.map((x) => [x.to, x.fromTitle, x.toTitle, x.date, x.chosen.mode, x.chosen.name])).toEqual([
      [1, 'Samarqand', 'Buxoro', '2027-04-04', 'train', 'Afrosiyob'],
      [2, 'Buxoro', 'Xiva', '2027-04-06', 'train', 'Tezyurar poyezd'],
    ]);
    const car = { ...base, stops: base.stops!.map((s, i) => (i === 1 ? { ...s, transfer: 'car' as const } : s)) };
    expect(tripTransfers(car, city('samarqand'))[0].chosen).toMatchObject({ mode: 'car', name: 'Taksi' });
    // Bunday variant yo'q — tavsiya qilingani
    const ship = { ...base, stops: base.stops!.map((s, i) => (i === 2 ? { ...s, transfer: 'flight' as const } : s)) };
    expect(tripTransfers(ship, city('samarqand'))[1].chosen.name).toBe('Tezyurar poyezd');
  });

  it('bazada yo‘q yo‘l — masofaga qarab: uzoq — samolyot (Aviasales, bir tomonga, kishilar bilan)', () => {
    const t = {
      ...base,
      destination: 'Istanbul',
      stops: [
        { city: 'istanbul', nights: 3 },
        { city: 'dubai', nights: 3 },
      ],
    };
    const [x] = tripTransfers(t, city('istanbul'));
    expect(x.chosen).toMatchObject({ mode: 'flight', estimate: true });
    expect(x.chosen.min).toBeGreaterThan(200);
    expect(x.chosen.usd).toBeGreaterThan(100);
    expect(transferLink(x, t, 2)).toMatch(/aviasales\.com\/search\/IST0404DXB2\?/);
  });

  it('bir shaharda ikki bosqich — yo‘l yo‘q; bosqichsiz safar — yo‘l yo‘q', () => {
    const same = {
      ...base,
      stops: [
        { city: 'samarqand', nights: 3 },
        { city: 'samarqand', nights: 3 },
      ],
    };
    expect(tripTransfers(same, city('samarqand'))).toEqual([]);
    expect(tripTransfers({ ...base, stops: undefined }, city('samarqand'))).toEqual([]);
  });

  it('narxga kishi boshiga qo‘shiladi; bronlarda mehmonxonalar orasida turadi', () => {
    const transport = () => tripCost(base, city('samarqand'))!.lines.find((l) => l.key === 'transport')!.usd;
    const before = transport();
    // Afrosiyob 10$ qimmatlasa — 2 kishiga 20$
    setPriceTable(parsePriceTable({ updated: 'x', routes: { 'samarqand-buxoro': [['train', 'Afrosiyob', 100, 26, '']] } }, BUNDLED_PRICES));
    expect(transport() - before).toBe(20);
    setPriceTable(null);
    const b = tripBookings(base, city('samarqand'), 'TAS');
    expect(b.map((x) => x.id)).toEqual(['flight', 'hotel-0', 'train-0', 'hotel-1', 'train-1', 'hotel-2', 'flight-back']);
    expect(b[2]).toMatchObject({ title: 'Poyezd · Samarqand → Buxoro', url: 'https://eticket.railway.uz', usd: 32 });
    expect(b[2].detail).toBe('4-aprel · Afrosiyob · ~1 soat 40 daq · 2 kishi');
  });

  it('noto‘g‘ri saqlangan yo‘l turi tashlanadi', () => {
    const t = sanitizeTrip({
      ...base,
      stops: [
        { city: 'samarqand', nights: 3 },
        { city: 'buxoro', nights: 3, transfer: 'kema' },
      ],
    })!;
    expect(t.stops![1]).not.toHaveProperty('transfer');
  });
});

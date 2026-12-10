import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { Trip } from '../types';
import { MADINA, MAKKA, umraStops } from '../umra';
import { buildTripItinerary } from '../tripPlan';
import { regionCity } from '../umraPlan';

const city = CITIES.find((c) => c.id === 'makka') as City;

const base: Trip = {
  id: 'u',
  name: 'Umra',
  destination: 'Makka va Madina',
  startDate: '2027-01-02',
  endDate: '2027-01-09',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  arrival: '13:00',
  departure: '19:30',
};
const all = city.places.filter((p) => p.kind !== 'ovqat' && p.priority === 1).map((p) => p.id);
const ids = (d: { items: { place: { id: string } }[] }) => d.items.map((i) => i.place.id);

describe('regionCity', () => {
  it('Madina qismi faqat Madina joylari bilan, aeroporti MED', () => {
    const m = regionCity(city, MADINA);
    expect(m.areas).toEqual(['Masjid an-Nabaviy', 'Madina atrofi']);
    expect(m.places.every((p) => m.areas.includes(p.area))).toBe(true);
    expect(m.regions).toBeUndefined();
  });
});

describe('Umra rejasi: avval Madina (3 kecha), keyin Makka (4 kecha)', () => {
  const trip = { ...base, stops: umraStops(base, 'madina', 3) };
  const plan = buildTripItinerary({ trip, city, selected: all });
  const day = (date: string) => plan.days.find((d) => d.date === date)!;

  it('ikki mehmonxona: Madina va Makka', () => {
    expect(plan.stays?.map((s) => [s.region, s.area, s.start, s.end])).toEqual([
      [MADINA, 'Masjid an-Nabaviy', '2027-01-02', '2027-01-05'],
      [MAKKA, 'Masjid al-Haram', '2027-01-05', '2027-01-09'],
    ]);
  });

  it('Madina kunlarida faqat Madina joylari, Makka kunlarida — Makka joylari', () => {
    const madina = regionCity(city, MADINA).places.map((p) => p.id);
    const makka = regionCity(city, MAKKA).places.map((p) => p.id);
    for (const d of ['2027-01-03', '2027-01-04']) expect(ids(day(d)).every((id) => madina.includes(id))).toBe(true);
    for (const d of ['2027-01-06', '2027-01-07', '2027-01-08'])
      expect(
        ids(day(d))
          .filter((id) => !id.startsWith('umra-'))
          .every((id) => makka.includes(id)),
      ).toBe(true);
  });

  it("o'tish kuni: Madinada ehrom, 15:00 poyezd, kechqurun Makkada Umra", () => {
    const d = day('2027-01-05');
    expect(d.kind).toBe('umra');
    const list = ids(d);
    const order = ['umra-ehrom', 'train-madina-makka', 'umra-tavof', 'umra-say', 'umra-soch'].map((id) => list.indexOf(id));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(d.items.find((i) => i.place.id === 'train-madina-makka')?.time).toBe('15:00');
    // Ehromdan keyin Madinada sayr yo'q, Umradan oldin Makkada ham
    const ehrom = d.items.find((i) => i.place.id === 'umra-ehrom')!.time;
    const tavof = d.items.find((i) => i.place.id === 'umra-tavof')!.time;
    expect(d.items.filter((i) => !i.meal && !RITE(i.place.id) && i.time > ehrom && i.time < tavof)).toEqual([]);
  });

  it("oxirgi kuni reysdan oldin Vido' tavofi, Madinaga qaytilmaydi", () => {
    const d = day('2027-01-09');
    expect(ids(d)).toContain('umra-vido');
    const vido = d.items.find((i) => i.place.id === 'umra-vido')!.time;
    expect(d.items.filter((i) => i.time > vido)).toEqual([]);
  });

  it('Umra faqat bir marta', () => {
    expect(plan.days.flatMap(ids).filter((id) => id === 'umra-tavof')).toHaveLength(1);
  });
});

describe('Umra rejasi: avval Makka', () => {
  const trip = { ...base, stops: umraStops(base, 'makka', 3) };
  const plan = buildTripItinerary({ trip, city, selected: all });

  it('kelgan kuni Umra, ehrom samolyotda; Makkadan ketishda Vido va poyezd', () => {
    const first = plan.days[0];
    expect(first.kind).toBe('umra');
    expect(first.notes.join(' ')).toMatch(/uchishdan oldin/);
    const transfer = plan.days.find((d) => d.date === plan.stays![1].start)!;
    const list = ids(transfer);
    expect(list.indexOf('umra-vido')).toBeGreaterThanOrEqual(0);
    expect(list.indexOf('umra-vido')).toBeLessThan(list.indexOf('train-makka-madina'));
  });
});

describe('tunda uchish', () => {
  it("06:10 reysda Vido' yarim tundan keyin, reysdan oldin", () => {
    const trip = { ...base, departure: '06:10', stops: umraStops(base, 'madina', 3) };
    const plan = buildTripItinerary({ trip, city, selected: all });
    const vido = plan.days.flatMap((d) => d.items.map((i) => ({ date: d.date, ...i }))).find((i) => i.place.id === 'umra-vido');
    expect(vido?.date).toBe('2027-01-09');
    expect(vido!.time < '04:10').toBe(true);
  });
});

describe('bosqichsiz Makka safari — avvalgidek', () => {
  it('stops yo‘q bo‘lsa — oddiy reja, Umra amallari qo‘shilmaydi', () => {
    const plan = buildTripItinerary({ trip: base, city, selected: all });
    expect(plan.stays).toBeUndefined();
    expect(plan.days.flatMap(ids).some((id) => id.startsWith('umra-'))).toBe(false);
  });
});

const RITE = (id: string) => id.startsWith('umra-') || id.startsWith('train-');

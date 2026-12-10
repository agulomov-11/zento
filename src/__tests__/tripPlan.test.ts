import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { arriveMin, buildTripItinerary, departMin, transferPlace } from '../tripPlan';
import { placeById } from '../planner';
import { tripTransfers } from '../transfers';
import { Trip } from '../types';

const byId = (id: string) => CITIES.find((c) => c.id === id) as City;
const samarqand = byId('samarqand');

const base: Trip = {
  id: 'uz',
  name: 'Oltin halqa',
  destination: 'Samarqand',
  startDate: '2027-04-01',
  endDate: '2027-04-07',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  arrival: '10:00',
  departure: '18:00',
  stops: [
    { city: 'samarqand', nights: 2 },
    { city: 'buxoro', nights: 2 },
    { city: 'xiva', nights: 2 },
  ],
};
const top = (ids: string[]) =>
  ids.flatMap((id) =>
    byId(id)
      .places.filter((p) => p.kind !== 'ovqat' && p.priority === 1)
      .map((p) => p.id),
  );
const ids = (d: { items: { place: { id: string } }[] }) => d.items.map((i) => i.place.id);
const sights = (d: { items: { place: { id: string }; meal?: unknown; prayer?: unknown }[] }) =>
  d.items.filter((i) => !i.meal && !i.prayer && !i.place.id.startsWith('move-')).map((i) => i.place.id);

describe('Samarqand → Buxoro → Xiva (poyezdda)', () => {
  const all = top(['samarqand', 'buxoro', 'xiva']);
  const plan = buildTripItinerary({ trip: base, city: samarqand, selected: all });
  const day = (date: string) => plan.days.find((d) => d.date === date)!;

  it('har shahar — o‘z mehmonxonasi va sanalari', () => {
    expect(plan.stays?.map((s) => [s.city, s.start, s.end])).toEqual([
      ['samarqand', '2027-04-01', '2027-04-03'],
      ['buxoro', '2027-04-03', '2027-04-05'],
      ['xiva', '2027-04-05', '2027-04-07'],
    ]);
    expect(byId('buxoro').areas).toContain(plan.stays?.[1].area);
  });

  it('o‘tish kunlari birlashadi va yo‘l rejada bor', () => {
    expect(plan.days.map((d) => d.date)).toEqual([
      '2027-04-01',
      '2027-04-02',
      '2027-04-03',
      '2027-04-04',
      '2027-04-05',
      '2027-04-06',
      '2027-04-07',
    ]);
    expect(day('2027-04-03').kind).toBe('transfer');
    expect(day('2027-04-05').kind).toBe('transfer');
    const move = day('2027-04-03').items.find((i) => i.place.id === 'move-0')!;
    expect(move.time).toBe('11:00');
    expect(move.place.cost).toBe(0);
    expect(move.place.name).toMatch(/Samarqand → Buxoro/);
  });

  it('joylar o‘z shahri kunlarida: Buxoro joylari faqat Buxoro bosqichida', () => {
    const bux = new Set(byId('buxoro').places.map((p) => p.id));
    const xiva = new Set(byId('xiva').places.map((p) => p.id));
    for (const d of plan.days) {
      for (const id of sights(d)) {
        if (bux.has(id)) expect(d.date >= '2027-04-03' && d.date <= '2027-04-05').toBe(true);
        if (xiva.has(id)) expect(d.date >= '2027-04-05').toBe(true);
      }
    }
    // Kun tartibi: o'tish kunida eski shahar joylari — yo'ldan oldin, yangisi — keyin
    const t = day('2027-04-03');
    const at = (id: string) => t.items.find((i) => i.place.id === id)!.time;
    for (const id of sights(t)) {
      if (bux.has(id)) expect(at(id) > at('move-0')).toBe(true);
      else expect(at(id) < at('move-0')).toBe(true);
    }
  });

  it('tanlanganlarning hammasi rejada yoki "sig‘madi" ro‘yxatida', () => {
    const planned = new Set(plan.days.flatMap(sights));
    const left = new Set(plan.leftover.map((p) => p.id));
    expect(all.every((id) => planned.has(id) || left.has(id))).toBe(true);
  });
});

describe('yo‘l vaqti', () => {
  it('uzoq yer yo‘li ertalab, samolyot tushda; soat mintaqasi hisobga olinadi', () => {
    const trip = {
      ...base,
      stops: [
        { city: 'istanbul', nights: 3 },
        { city: 'dubai', nights: 3, transfer: 'flight' as const },
      ],
    };
    const [t] = tripTransfers(trip, null);
    expect(t.chosen.mode).toBe('flight');
    expect(departMin(t)).toBe(12 * 60);
    // Istanbul (UTC+3) → Dubai (UTC+4): +1 soat
    expect(arriveMin(t, 'istanbul', 'dubai')).toBe(12 * 60 + t.chosen.min + 60);
    expect(transferPlace(t).icon).toBe('✈️');
    const plan = buildTripItinerary({ trip, city: byId('istanbul'), selected: top(['istanbul', 'dubai']) });
    expect(plan.stays?.map((s) => s.city)).toEqual(['istanbul', 'dubai']);
    expect(plan.days.find((d) => d.date === '2027-04-04')?.kind).toBe('transfer');
  });

  it('bitta shahar — oddiy reja (bosqichlarsiz)', () => {
    const plan = buildTripItinerary({ trip: { ...base, stops: undefined }, city: samarqand, selected: top(['samarqand']) });
    expect(plan.stays).toBeUndefined();
  });

  it('Xivaga uzoq taksi — 08:00 da', () => {
    const trip = {
      ...base,
      stops: [
        { city: 'buxoro', nights: 2 },
        { city: 'xiva', nights: 2, transfer: 'car' as const },
      ],
    };
    const [t] = tripTransfers(trip, null);
    expect(t.chosen.mode).toBe('car');
    expect(departMin(t)).toBe(t.chosen.min > 480 ? 480 : 660);
  });
});

it('ko‘p shaharli reja bo‘sh emas', () => {
  const plan = buildTripItinerary({ trip: base, city: samarqand, selected: top(['samarqand', 'buxoro', 'xiva']) });
  expect(plan.days.flatMap(ids).length).toBeGreaterThan(5);
});

it('placeById boshqa shahar joyini ham topadi (ko‘p shaharli safar rejasi)', () => {
  const bux = byId('buxoro').places[0];
  expect(placeById(samarqand, bux.id)).toBe(bux);
  expect(placeById(samarqand, 'yoq-joy')).toBeNull();
});

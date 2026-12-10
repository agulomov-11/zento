import { describe, expect, it } from '@jest/globals';
import { matchCity } from '../planner';
import { quickPlan } from '../quickPlan';
import { tripCity } from '../stops';
import { TEMPLATES } from '../templates';
import { Trip } from '../types';
import { UMRA_CITY } from '../umra';

const base: Trip = {
  id: 't',
  name: 'Sinov',
  destination: 'Istanbul',
  startDate: '2027-05-01',
  endDate: '2027-05-05',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};

describe('Oson boshlash', () => {
  it('bitta shahar: har kunga reja, mehmonxona hududi tavsiya qilinadi', () => {
    const t = quickPlan(base);
    const days = new Set(t.activities.map((a) => a.date));
    expect(days.size).toBeGreaterThanOrEqual(4);
    expect(t.hotelArea).toBeTruthy();
    // Bazada yo'q shahar — o'zgarmaydi
    const unknown = { ...base, destination: 'Atlantida' };
    expect(quickPlan(unknown)).toBe(unknown);
  });

  it('Umra: Madina va Makka bosqichlari o‘zi bo‘linadi', () => {
    const t = quickPlan({ ...base, destination: 'Makka va Madina', endDate: '2027-05-10' });
    expect(t.stops?.map((s) => s.region)).toEqual([1, 0]);
    expect(t.stops?.reduce((n, s) => n + s.nights, 0)).toBe(9);
    expect(t.activities.length).toBeGreaterThan(5);
  });

  it('ko‘p shahar: har shahar o‘z mehmonxonasi bilan', () => {
    const t = quickPlan({
      ...base,
      destination: 'Samarqand',
      endDate: '2027-05-07',
      stops: [
        { city: 'samarqand', nights: 3 },
        { city: 'buxoro', nights: 3 },
      ],
    });
    expect(t.stops?.every((s) => s.hotelArea)).toBe(true);
    expect(t.activities.some((a) => a.date === '2027-05-02')).toBe(true);
    expect(t.activities.some((a) => a.date === '2027-05-06')).toBe(true);
  });

  it('namunalar: shaharlar bazada, kechalar mos', () => {
    for (const tp of TEMPLATES) {
      expect(matchCity(tp.destination)).toBeTruthy();
      if (tp.stops) expect(tp.stops.reduce((n, s) => n + s.nights, 0)).toBe(tp.nights);
    }
    expect(tripCity({ destination: TEMPLATES[0].destination })?.id).toBe(UMRA_CITY);
  });
});

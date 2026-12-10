import { describe, expect, it } from '@jest/globals';
import { planForBudget } from '../budgetPlan';
import { tripCity } from '../stops';
import { tripCost } from '../tripCost';
import { Trip } from '../types';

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
  style: 3,
};
const total = (t: Trip) => tripCost(t, tripCity(t), 'TAS')!.total;

describe('Byudjetga qarab reja', () => {
  it('byudjetsiz — tanlangan uslubda, belgi yo‘q', () => {
    const t = planForBudget(base);
    expect(t.style).toBe(3);
    expect(t.budgetFit).toBeUndefined();
    expect(t.activities.length).toBeGreaterThan(5);
  });

  it('pul ko‘p — tanlangan (hashamatli) uslubda qoladi', () => {
    const t = planForBudget({ ...base, budget: 100000 });
    expect(t.style).toBe(3);
    expect(t.budgetFit).toEqual({ chosen: 3, removed: 0, fits: true });
  });

  it('pul kam — arzonroq uslub tanlanadi va byudjetga sig‘adi', () => {
    const lux = total(planForBudget({ ...base }));
    const cheap = total(planForBudget({ ...base, style: 1 }));
    const budget = Math.round((lux + cheap) / 2);
    const t = planForBudget({ ...base, budget });
    expect(t.style).toBeLessThan(3);
    expect(t.budgetFit?.fits).toBe(true);
    expect(total(t)).toBeLessThanOrEqual(budget);
  });

  it('so‘mda ham ishlaydi; juda kam bo‘lsa — eng arzon reja, sig‘magani belgilanadi', () => {
    const t = planForBudget({ ...base, budget: 1000000, currency: 'UZS' });
    expect(t.style).toBe(1);
    expect(t.budgetFit).toEqual({ chosen: 3, removed: 0, fits: false });
    expect(t.activities.length).toBeGreaterThan(0);
  });

  it('pullik joylarni olib tashlash bilan sig‘sa — olib tashlanadi', () => {
    const cheapest = planForBudget({ ...base, style: 1 });
    const paid = cheapest.activities.filter((a) => a.kind !== 'ovqat' && (a.cost ?? 0) > 0);
    expect(paid.length).toBeGreaterThan(0);
    const budget = Math.ceil(total(cheapest) - Math.max(...paid.map((a) => a.cost ?? 0)) / 2);
    const t = planForBudget({ ...base, budget });
    expect(t.style).toBe(1);
    expect(t.budgetFit?.removed).toBeGreaterThan(0);
    expect(total(t)).toBeLessThanOrEqual(budget);
  });
});

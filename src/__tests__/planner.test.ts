import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { CITIES } from '../destinations/data';
import {
  applyPlan,
  computePace,
  dayWindow,
  DEFAULT_PACE,
  firstPlannableDay,
  matchCity,
  MAX_PACE,
  MIN_PACE,
  nearbyMeals,
  PlanInput,
  regionOf,
  suggestDay,
  suggestTrip,
} from '../planner';
import { Activity, Trip } from '../types';

const istanbul = CITIES.find((c) => c.id === 'istanbul')!;
const makka = CITIES.find((c) => c.regions)!;

// Testlar uchun "bugun" — 2027-03-10 (Chorshanba)
beforeAll(() => {
  jest.useFakeTimers({ now: new Date(2027, 2, 10, 9) });
});
afterAll(() => {
  jest.useRealTimers();
});

const trip = (over: Partial<Trip> = {}): Trip => ({
  id: 't1',
  name: 'Test',
  destination: 'Istanbul',
  startDate: '2027-03-12',
  endDate: '2027-03-15',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  style: 2,
  ...over,
});

const act = (date: string, placeId: string, done: boolean, i = 0): Activity => ({
  id: `${date}-${i}`,
  date,
  time: '10:00',
  title: placeId,
  place: '',
  note: '',
  done,
  placeId,
  kind: 'tarix',
});

describe('matchCity', () => {
  it('shahar nomi va taxalluslarini taniydi', () => {
    expect(matchCity('Istanbul')?.id).toBe('istanbul');
    expect(matchCity('стамбул')?.id).toBe('istanbul');
    expect(matchCity('Yozda Istanbulga emas, istanbul safari')?.id).toBe('istanbul');
  });

  it('noma’lum yoki bo‘sh manzil — null', () => {
    expect(matchCity('')).toBeNull();
    expect(matchCity('Atlantida')).toBeNull();
  });

  it('har bir shahar o‘z nomi bilan topiladi', () => {
    for (const c of CITIES) expect(matchCity(c.name)?.id).toBe(c.id);
  });
});

describe('ma’lumotlar bazasi yaxlitligi', () => {
  it('har bir joy shahar hududlaridan biriga tegishli, id’lar takrorlanmaydi', () => {
    const ids = new Set<string>();
    for (const c of CITIES) {
      for (const p of c.places) {
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
        expect(p.area === '*' || c.areas.includes(p.area)).toBe(true);
        expect(p.cost).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('firstPlannableDay', () => {
  it('boshlanmagan sayohat — boshlanish kuni; davom etayotgan — bugun; tugagan — null', () => {
    expect(firstPlannableDay(trip())).toBe('2027-03-12');
    expect(firstPlannableDay(trip({ startDate: '2027-03-08' }))).toBe('2027-03-10');
    expect(firstPlannableDay(trip({ startDate: '2027-03-01', endDate: '2027-03-05' }))).toBeNull();
  });
});

describe('computePace', () => {
  const base: PlanInput = { startDate: '2027-03-08', endDate: '2027-03-14', style: 2, activities: [] };

  it('tarix bo‘lmasa — standart temp', () => {
    expect(computePace(base, '2027-03-10')).toEqual({ pace: DEFAULT_PACE, note: null });
  });

  it('kechagi hammasi bajarilgan bo‘lsa — bittaga ko‘p', () => {
    const activities = [0, 1, 2, 3].map((i) => act('2027-03-09', `p${i}`, true, i));
    expect(computePace({ ...base, activities }, '2027-03-10').pace).toBe(5);
  });

  it('ulgurilmagan bo‘lsa — ulgurgancha, lekin MIN_PACE dan kam emas', () => {
    const activities = [0, 1, 2, 3].map((i) => act('2027-03-09', `p${i}`, i < 3, i));
    expect(computePace({ ...base, activities }, '2027-03-10').pace).toBe(3);
    const none = [0, 1, 2].map((i) => act('2027-03-09', `p${i}`, false, i));
    expect(computePace({ ...base, activities: none }, '2027-03-10').pace).toBe(MIN_PACE);
  });

  it('MAX_PACE dan oshmaydi', () => {
    const activities = Array.from({ length: MAX_PACE }, (_, i) => act('2027-03-09', `p${i}`, true, i));
    expect(computePace({ ...base, activities }, '2027-03-10').pace).toBe(MAX_PACE);
  });
});

describe('suggestDay', () => {
  it('temp bo‘yicha joylar, tushlik va kechki ovqat; vaqt tartibida', () => {
    const plan = suggestDay(trip(), istanbul, '2027-03-12');
    const sights = plan.items.filter((i) => !i.meal);
    expect(sights.length).toBeGreaterThan(0);
    expect(sights.length).toBeLessThanOrEqual(DEFAULT_PACE);
    expect(plan.items.some((i) => i.meal === 'tushlik')).toBe(true);
    expect(plan.items.some((i) => i.meal === 'kechki')).toBe(true);
    const times = plan.items.map((i) => i.time);
    expect([...times].sort()).toEqual(times);
    expect(times[0] >= '09:00').toBe(true);
  });

  it('yopiq kunda joy taklif qilinmaydi', () => {
    const date = '2027-03-12';
    const wd = new Date(2027, 2, 12).getDay();
    const plan = suggestDay(trip(), istanbul, date);
    for (const it of plan.items) expect(it.place.closed?.includes(wd) ?? false).toBe(false);
  });

  it('uzoq hududli shaharda bir kun bitta mintaqada qoladi', () => {
    const plan = suggestDay(trip({ destination: makka.name }), makka, '2027-03-12');
    const regions = new Set(plan.items.filter((i) => i.place.area !== '*').map((i) => regionOf(makka, i.place.area)));
    expect(regions.size).toBeLessThanOrEqual(1);
  });
});

describe('suggestTrip + applyPlan', () => {
  it('har kunga reja, joylar kunlar orasida takrorlanmaydi', () => {
    const t = trip();
    const plans = suggestTrip(t, istanbul);
    expect(plans.map((p) => p.date)).toEqual(['2027-03-12', '2027-03-13', '2027-03-14', '2027-03-15']);
    const sightIds = plans.flatMap((p) => p.items.filter((i) => !i.meal).map((i) => i.place.id));
    expect(new Set(sightIds).size).toBe(sightIds.length);
  });

  it('applyPlan rejani faoliyatlarga aylantiradi, qayta taklifda o‘sha kun o‘tkazib yuboriladi', () => {
    const t = trip();
    const [first] = suggestTrip(t, istanbul);
    const applied = applyPlan(t, first.date, first.items);
    expect(applied.activities).toHaveLength(first.items.length);
    expect(applied.activities.every((a) => a.date === first.date && a.placeId)).toBe(true);
    expect(suggestTrip(applied, istanbul).map((p) => p.date)).not.toContain(first.date);
  });
});

describe('kunlarga teng taqsimlash', () => {
  const samarqand = CITIES.find((c) => c.id === 'samarqand')!;

  it('7 kunlik sayohatda joylar birinchi kunlarga yig\u2018ilib qolmaydi, hech bir kun bo\u2018sh emas', () => {
    for (const city of [samarqand, istanbul]) {
      const plans = suggestTrip(trip({ startDate: '2027-03-12', endDate: '2027-03-18' }), city);
      expect(plans).toHaveLength(7);
      const counts = plans.map((p) => p.items.filter((i) => !i.meal).length);
      expect(Math.min(...counts)).toBeGreaterThanOrEqual(1);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(2);
    }
  });

  it('joylar kam kunda bo\u2018sh vaqt ko\u2018rsatiladi', () => {
    const plans = suggestTrip(trip({ startDate: '2027-03-12', endDate: '2027-03-18' }), samarqand);
    expect(plans.some((p) => p.free !== null)).toBe(true);
  });
});

describe('yetib kelish va ketish vaqti', () => {
  const t = trip({ startDate: '2027-03-12', endDate: '2027-03-15', arrival: '15:00', departure: '13:00' });

  it('birinchi kun yetib kelgandan 1,5 soat keyin, oxirgi kun reysdan 3 soat oldin tugaydi', () => {
    expect(dayWindow(t, '2027-03-12')).toEqual({ start: 16 * 60 + 30, end: 22 * 60 });
    expect(dayWindow(t, '2027-03-15')).toEqual({ start: 9 * 60, end: 10 * 60 });
    expect(dayWindow(t, '2027-03-13')).toEqual({ start: 9 * 60, end: 22 * 60 });
  });

  it('reja shu oraliqdan chiqmaydi, erta ketiladigan kunga joy qo\u2018yilmaydi', () => {
    const plans = suggestTrip(t, istanbul);
    const first = plans.find((p) => p.date === '2027-03-12')!;
    expect(first.items.length).toBeGreaterThan(0);
    expect(first.items.every((i) => i.time >= '16:30')).toBe(true);
    expect(first.items.some((i) => i.place.time === 'ertalab')).toBe(false);
    expect(plans.find((p) => p.date === '2027-03-15')).toBeUndefined();
  });
});

describe('nearbyMeals', () => {
  it('faqat so‘ralgan ovqat turi, avval yaqin va byudjetga mos', () => {
    const list = nearbyMeals(istanbul, 'tushlik', ['Eski shahar'], 1);
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => p.kind === 'ovqat' && p.meal === 'tushlik')).toBe(true);
    expect(list[0].area === 'Eski shahar' || list[0].area === '*').toBe(true);
  });
});

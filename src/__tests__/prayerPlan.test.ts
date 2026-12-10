import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { buildItinerary, prayerSlots, sightMinutes } from '../itinerary';
import { toMinutes } from '../planner';
import { calcTripPrayers } from '../prayer';
import { PrayerTimes, Trip } from '../types';
import { umraStops } from '../umra';
import { buildTripItinerary } from '../tripPlan';

const TIMES: PrayerTimes = ['06:50', '08:27', '13:14', '16:18', '17:59', '19:31'];

describe('prayerSlots', () => {
  it('oddiy kun: besh namoz, Quyosh yo‘q', () => {
    const s = prayerSlots(TIMES, '2027-01-14'); // payshanba
    expect(s.map((q) => q.id)).toEqual(['namoz-bomdod', 'namoz-peshin', 'namoz-asr', 'namoz-shom', 'namoz-xufton']);
    expect(s[1]).toEqual({ id: 'namoz-peshin', at: 13 * 60 + 14, dur: 30 });
  });

  it('juma kuni Peshin o‘rniga Juma — 20 daqiqa oldin, 1 soat', () => {
    const s = prayerSlots(TIMES, '2027-01-15');
    expect(s.map((q) => q.id)).not.toContain('namoz-peshin');
    expect(s.find((q) => q.id === 'namoz-juma')).toEqual({ id: 'namoz-juma', at: 12 * 60 + 54, dur: 60 });
  });

  it('yarim tundan keyingi Xufton (shimolda, yozda) rejaga kirmaydi', () => {
    const s = prayerSlots(['02:10', '03:40', '13:20', '17:50', '23:05', '00:40'], '2027-06-24');
    expect(s.map((q) => q.id)).not.toContain('namoz-xufton');
  });
});

describe('sightMinutes', () => {
  it('oraliqdagi namozlar vaqti sayrdan ayriladi', () => {
    const win = { start: 9 * 60, end: 22 * 60 };
    const withPrayers = { ...win, prayers: prayerSlots(TIMES, '2027-01-14') };
    // Bomdod 06:50 — oraliqdan tashqarida; Peshin, Asr, Shom, Xufton — 4 × 30
    expect(sightMinutes(win) - sightMinutes(withPrayers)).toBe(120);
  });
});

const istanbul = CITIES.find((c) => c.id === 'istanbul') as City;
const trip: Trip = {
  id: 'p',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-18',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  arrival: '10:00',
  departure: '18:00',
};
const selected = istanbul.places.filter((p) => p.priority === 1 && p.kind !== 'ovqat').map((p) => p.id);
const prayers = calcTripPrayers(trip, istanbul).days;
const plan = buildItinerary({ trip, city: istanbul, selected, prayers });
const min = (t: string) => toMinutes(t) as number;

describe('Namozli kun rejasi', () => {
  it('namozsiz (sozlama o‘chiq) — rejada namoz yo‘q', () => {
    const off = buildItinerary({ trip, city: istanbul, selected });
    expect(off.days.flatMap((d) => d.items).some((i) => i.prayer)).toBe(false);
  });

  it('har kuni namozlar bor, kun vaqt tartibida', () => {
    for (const d of plan.days) {
      expect(d.items.some((i) => i.prayer)).toBe(true);
      const times = d.items.map((i) => i.time);
      expect([...times].sort()).toEqual(times);
    }
  });

  it('sayr joyi namoz vaqtida boshlanmaydi (namoz — yo‘lga chiqishdan oldin)', () => {
    for (const d of plan.days) {
      for (const q of d.items.filter((i) => i.prayer)) {
        const s = min(q.time);
        const e = s + q.place.hours * 60;
        const clash = d.items.filter((i) => !i.prayer && min(i.time) > s && min(i.time) < e);
        expect(clash.map((i) => i.place.id)).toEqual([]);
      }
    }
  });

  it('ovqat paytida vaqti kirsa — ovqatdan keyin', () => {
    for (const d of plan.days) {
      for (const m of d.items.filter((i) => i.meal)) {
        const s = min(m.time);
        const len = m.meal === 'tushlik' ? 60 : 75;
        expect(d.items.filter((i) => i.prayer && min(i.time) > s && min(i.time) < s + len)).toEqual([]);
      }
    }
  });

  it('juma kuni — Juma (Peshin emas), ovqat va sayr bilan ustma-ust emas', () => {
    const fri = plan.days.find((d) => d.date === '2027-01-15')!;
    const ids = fri.items.map((i) => i.place.id);
    expect(ids).toContain('namoz-juma');
    expect(ids).not.toContain('namoz-peshin');
    const j = min(fri.items.find((i) => i.place.id === 'namoz-juma')!.time);
    for (const i of fri.items.filter((x) => !x.prayer)) {
      const s = min(i.time);
      const e = s + (i.meal ? 60 : i.place.hours * 60);
      expect(j >= e || j + 60 <= s).toBe(true);
    }
  });

  it('kelish kuni samolyotda, ketish kuni aeroportga chiqqandan keyin — namoz yo‘q', () => {
    const first = plan.days[0];
    const last = plan.days[plan.days.length - 1];
    // 10:00 qo'nish → mehmonxonada ~12:00 dan oldin emas
    expect(first.items.filter((i) => i.prayer).every((i) => min(i.time) >= 11 * 60)).toBe(true);
    expect(first.items.map((i) => i.place.id)).not.toContain('namoz-bomdod');
    // 18:00 reys → mehmonxonadan ~15:00 gacha chiqiladi: Asr (16:22), Shom yo'q
    const ids = last.items.map((i) => i.place.id);
    expect(ids).not.toContain('namoz-asr');
    expect(ids).not.toContain('namoz-shom');
    expect(ids).toContain('namoz-bomdod');
  });

  it('kelish vaqti noma’lum bo‘lsa — birinchi kuni Bomdod yo‘q', () => {
    const t = { ...trip, arrival: undefined };
    const first = buildItinerary({ trip: t, city: istanbul, selected, prayers }).days[0];
    expect(first.items.map((i) => i.place.id)).not.toContain('namoz-bomdod');
    expect(first.items.map((i) => i.place.id)).toContain('namoz-peshin');
  });

  it('bo‘sh kunda ham namozlar ko‘rinadi, kun turi — dam olish', () => {
    const rest = buildItinerary({ trip, city: istanbul, selected: [], prayers });
    const mid = rest.days.find((d) => d.date === '2027-01-16')!;
    expect(mid.kind).toBe('rest');
    expect(mid.items.every((i) => i.prayer)).toBe(true);
    expect(mid.items).toHaveLength(5);
  });
});

describe('Umra kechasi namoz bilan', () => {
  const makka = CITIES.find((c) => c.id === 'makka') as City;
  const base: Trip = {
    ...trip,
    id: 'u',
    destination: 'Makka va Madina',
    startDate: '2026-12-09',
    endDate: '2026-12-15',
    arrival: '08:00',
    departure: '06:10',
  };
  const umra = { ...base, stops: umraStops(base, 'madina', 3) };
  const p = buildTripItinerary({ trip: umra, city: makka, selected: [], prayers: calcTripPrayers(umra, makka).days });
  const day = p.days.find((d) => d.date === '2026-12-12')!;
  const at = (id: string) => min(day.items.find((i) => i.place.id === id)!.time);

  it('tavofdan oldin vaqti kirgan Xufton — avval, tavof undan keyin', () => {
    expect(at('namoz-xufton')).toBeLessThan(at('umra-tavof'));
    expect(at('namoz-xufton') + 30).toBeLessThanOrEqual(at('umra-tavof'));
  });

  it('poyezdda ketayotganda (Asr, Shom) rejaga yozilmaydi, bir namoz ikki marta chiqmaydi', () => {
    const ids = day.items.filter((i) => i.prayer).map((i) => i.place.id);
    expect(ids).not.toContain('namoz-asr');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('erta tongda uchiladigan kuni Bomdod yo‘q (aeroportda)', () => {
    const last = p.days.find((d) => d.date === '2026-12-15')!;
    expect(last.items.map((i) => i.place.id)).not.toContain('namoz-bomdod');
  });
});

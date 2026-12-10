/**
 * Butun baza bo'yicha tekshiruv: har shahar, Umra, namunalar va har ma'lum shaharlararo yo'l uchun
 * "Rejani darhol tuzish" ishlaydi — sanalar, vaqtlar, narx, namoz vaqtlari, davlat ma'lumoti to'g'ri.
 */
import { describe, expect, it } from '@jest/globals';
import prices from '../../data/prices.json';
import { COUNTRY_INFO, tripCountries } from '../countryInfo';
import { CITIES } from '../destinations/data';
import { calcTripPrayers } from '../prayer';
import { quickPlan } from '../quickPlan';
import { dayRoute } from '../route';
import { tripCity } from '../stops';
import { TEMPLATES } from '../templates';
import { tripTransfers } from '../transfers';
import { tripCost } from '../tripCost';
import { Stop, Trip } from '../types';

const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const mk = (destination: string, nights: number, style: 1 | 2 | 3 = 2, stops?: Stop[], extra: Partial<Trip> = {}): Trip => ({
  id: 't',
  name: 'Sinov',
  destination,
  startDate: '2027-05-01',
  endDate: addDays('2027-05-01', nights),
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  style,
  stops,
  ...extra,
});
const mins = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3);

/** Topilgan xatolar ro'yxati (bo'sh bo'lishi kerak) */
function problems(label: string, trip: Trip): string[] {
  const out: string[] = [];
  const t = quickPlan(trip);
  const city = tripCity(t);
  if (!city) return [`${label}: shahar topilmadi`];
  const dates: string[] = [];
  for (let d = t.startDate; d <= t.endDate; d = addDays(d, 1)) dates.push(d);
  for (const d of dates) {
    const acts = t.activities.filter((a) => a.date === d);
    const times = acts.map((a) => a.time).filter(Boolean);
    if (times.some((x) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(x))) out.push(`${label} ${d}: noto'g'ri vaqt`);
    if (times.some((x, i) => i > 0 && mins(x) < mins(times[i - 1]))) out.push(`${label} ${d}: vaqtlar tartibsiz`);
    const r = dayRoute(city, acts);
    if (!Number.isFinite(r.totalMin) || !Number.isFinite(r.totalCost)) out.push(`${label} ${d}: yo'l NaN`);
  }
  if (t.activities.some((a) => !dates.includes(a.date))) out.push(`${label}: safardan tashqari kun`);
  const sights = t.activities.filter((a) => a.placeId && a.kind !== 'ovqat').map((a) => a.placeId);
  if (new Set(sights).size !== sights.length) out.push(`${label}: joy takrorlandi`);
  if (/NaN|null|Infinity/.test(JSON.stringify(tripCost(t, city)))) out.push(`${label}: narx noto'g'ri`);
  const pr = calcTripPrayers(t, city);
  if (dates.some((d) => !pr.days[d]?.every((x) => /^\d\d:\d\d$/.test(x)))) out.push(`${label}: namoz vaqti yo'q`);
  for (const c of tripCountries(t, city)) if (!COUNTRY_INFO[c.code]) out.push(`${label}: davlat ma'lumoti yo'q (${c.code})`);
  if (t.stops) {
    if (tripTransfers(t, city).length !== t.stops.length - 1) out.push(`${label}: shaharlararo yo'l yetishmaydi`);
    if (t.stops.some((s) => !s.hotelArea)) out.push(`${label}: bosqichda mehmonxona hududi yo'q`);
  } else if (!t.hotelArea) out.push(`${label}: mehmonxona hududi yo'q`);
  return out;
}

const emptyDays = (t: Trip) => {
  const days = new Set(t.activities.filter((a) => a.kind !== 'ovqat').map((a) => a.date));
  let n = 0;
  for (let d = t.startDate; d < t.endDate; d = addDays(d, 1)) if (!days.has(d)) n++;
  return n;
};

describe('Butun baza: har shahar, Umra, ko‘p shaharli safar', () => {
  it('har shahar: 1, 3 va 6 kecha, tejamkor va hashamatli uslubda', () => {
    const out = CITIES.flatMap((c) =>
      [1, 3, 6].flatMap((n) => ([1, 3] as const).flatMap((s) => problems(`${c.id}/${n}/${s}`, mk(c.name, n, s)))),
    );
    expect(out).toEqual([]);
  });

  it('kechasi yetib kelish va erta ketish', () => {
    const out = CITIES.flatMap((c) => problems(`${c.id}/kech`, mk(c.name, 3, 2, undefined, { arrival: '23:00', departure: '05:00' })));
    expect(out).toEqual([]);
  });

  it('namunalar va Umra (3–14 kecha)', () => {
    const out = [
      ...TEMPLATES.map((tp) => problems(`namuna:${tp.id}`, mk(tp.destination, tp.nights, 2, tp.stops))),
      ...[3, 5, 9, 14].map((n) => problems(`umra/${n}`, mk('Makka va Madina', n))),
    ].flat();
    expect(out).toEqual([]);
  });

  it('har ma‘lum shaharlararo yo‘l va yo‘li bazada yo‘q uzoq juftlik', () => {
    const pairs = Object.keys(prices.routes)
      .map((k) => k.split('-'))
      .filter((p) => !p.includes('madina'));
    const out = [...pairs, ['parij', 'seul']].flatMap(([a, b]) =>
      problems(
        `${a}-${b}`,
        mk(a, 6, 2, [
          { city: a, nights: 3 },
          { city: b, nights: 3 },
        ]),
      ),
    );
    expect(out).toEqual([]);
  });

  it('reja bo‘sh kun qoldirmaydi: joylar yetsa keyingi muhimlikdagilar ham qo‘shiladi', () => {
    expect(emptyDays(quickPlan(mk('Antalya', 4)))).toBe(0);
    expect(emptyDays(quickPlan(mk('Makka va Madina', 9)))).toBe(0);
    const tpl = TEMPLATES.find((x) => x.id === 'turkiya')!;
    expect(emptyDays(quickPlan(mk(tpl.destination, tpl.nights, 2, tpl.stops)))).toBe(0);
  });
});

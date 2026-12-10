import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { TRANSIT } from '../destinations/transit';
import {
  dayAreas,
  dayFlights,
  dayFreeTime,
  dayRoute,
  directionsUrl,
  formatMin,
  legBetween,
  routeReadiness,
  tripMapUrl,
  wholeDayUrl,
} from '../route';
import { dayCityLabel } from '../stops';
import { transferOf, tripTransfers } from '../transfers';
import { Activity } from '../types';

const istanbul = CITIES.find((c) => c.id === 'istanbul')!;
const makka = CITIES.find((c) => c.regions)!;

const act = (time: string, placeId?: string, title = 'Ish'): Activity => ({
  id: `${time}-${placeId}`,
  date: '2027-03-12',
  time,
  title,
  place: '',
  note: '',
  done: false,
  placeId,
});

describe('legBetween', () => {
  it('bir hudud ichida — piyoda', () => {
    expect(legBetween(istanbul, 'Eski shahar', 'Eski shahar')).toMatchObject({ mode: 'piyoda', approx: false });
    expect(legBetween(istanbul, '*', 'Bosfor').mode).toBe('piyoda');
  });

  it('ma’lum yo‘l ikki tomonga ham ishlaydi', () => {
    const there = legBetween(istanbul, 'Eski shahar', "Beyo'g'lu");
    const back = legBetween(istanbul, "Beyo'g'lu", 'Eski shahar');
    expect(there).toMatchObject({ mode: 'tramvay', approx: false });
    expect(back).toEqual(there);
  });

  it('noma’lum juftlik — shahar fallback’i, taxminiy', () => {
    const t = TRANSIT.istanbul;
    const pair = istanbul.areas
      .flatMap((a) => istanbul.areas.map((b) => [a, b] as const))
      .find(([a, b]) => a !== b && !t.links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a)));
    if (pair) expect(legBetween(istanbul, pair[0], pair[1])).toMatchObject({ ...t.fallback, approx: true });
  });

  it('turli mintaqalar orasida shaharlararo eslatma', () => {
    const [r1, r2] = makka.regions!;
    const leg = legBetween(makka, r1[0], r2[0]);
    const known = TRANSIT[makka.id]?.links.some((l) => [l.a, l.b].includes(r1[0]) && [l.a, l.b].includes(r2[0]));
    if (!known) expect(leg.line).toMatch(/Shaharlararo/);
  });

  it('shahar yoki hudud yo‘q — xaritada ko‘rish', () => {
    expect(legBetween(null, 'a', 'b')).toMatchObject({ mode: null, approx: true });
  });
});

describe('dayRoute', () => {
  it('joylarni vaqt bo‘yicha tartiblaydi, vaqtsizlar oxirida', () => {
    const places = istanbul.places.filter((p) => p.kind !== 'ovqat').slice(0, 3);
    const r = dayRoute(istanbul, [act('', places[0].id), act('14:00', places[1].id), act('09:00', places[2].id)]);
    expect(r.stops.map((s) => s.place?.id)).toEqual([places[2].id, places[1].id, places[0].id]);
    expect(r.legs).toHaveLength(2);
    expect(r.totalMin).toBe(r.legs.reduce((s, l) => s + l.min, 0));
  });

  it('bo‘sh kun — bo‘sh yo‘nalish', () => {
    expect(dayRoute(istanbul, [])).toEqual({ stops: [], legs: [], totalMin: 0, totalCost: 0 });
  });
});

describe('xarita havolalari', () => {
  it('yo‘nalish havolasi manzillarni kodlaydi', () => {
    const url = directionsUrl('Ayasofya, Istanbul', 'Galata', 'piyoda');
    expect(url).toContain(encodeURIComponent('Ayasofya, Istanbul'));
    expect(url).toMatch(/dirflg=w|travelmode=walking/);
  });

  it('butun kun: 0 → null, 1 → bitta joy, ko‘p → oraliq nuqtalar', () => {
    expect(wholeDayUrl([])).toBeNull();
    expect(wholeDayUrl(['A'])).toContain('A');
    expect(wholeDayUrl(['A', 'B', 'C'])).toContain('waypoints=B');
  });

  it('formatMin', () => {
    expect(formatMin(45)).toBe('45 daq');
    expect(formatMin(60)).toBe('1 soat');
    expect(formatMin(80)).toBe('1 soat 20 daq');
  });
});

describe('routeReadiness', () => {
  const trip = (activities: Activity[], extra = {}) => ({
    startDate: '2099-03-10',
    endDate: '2099-03-12',
    activities,
    ...extra,
  });
  const on = (date: string): Activity => ({ ...act('10:00', istanbul.places[0].id), id: date, date });

  it('rejasi yo‘q kunlarni sanaydi', () => {
    const r = routeReadiness(trip([on('2099-03-10'), on('2099-03-12')]));
    expect(r.days).toHaveLength(3);
    expect(r.ready).toEqual(['2099-03-10', '2099-03-12']);
    expect(r.missing).toEqual(['2099-03-11']);
  });

  it('hamma kun rejalangan bo‘lsa — ochiq', () => {
    const r = routeReadiness(trip([on('2099-03-10'), on('2099-03-11'), on('2099-03-12')]));
    expect(r.missing).toEqual([]);
  });

  it('sayr uchun vaqt qolmagan kun talab qilinmaydi (kechasi yetib kelish)', () => {
    const r = routeReadiness(trip([on('2099-03-11'), on('2099-03-12')], { arrival: '22:30' }));
    expect(r.days).not.toContain('2099-03-10');
    expect(r.missing).toEqual([]);
  });
});

describe('dayFlights', () => {
  const t = { startDate: '2099-03-10', endDate: '2099-03-12', arrival: '15:00', departure: '18:30' };
  it('1-kun — yetib kelish, oxirgi kun — ketish va aeroportga chiqish', () => {
    expect(dayFlights(t, '2099-03-10')).toEqual([{ kind: 'arrival', time: '15:00' }]);
    expect(dayFlights(t, '2099-03-11')).toEqual([]);
    expect(dayFlights(t, '2099-03-12')).toEqual([{ kind: 'departure', time: '18:30', leaveAt: '15:30' }]);
  });
  it('vaqt kiritilmagan bo‘lsa — reys yo‘q', () => {
    expect(dayFlights({ startDate: '2099-03-10', endDate: '2099-03-10' }, '2099-03-10')).toEqual([]);
  });
});

describe('dayFreeTime va dayAreas', () => {
  it('bitta qisqa joyli kunda bo‘sh vaqt chiqadi', () => {
    const p = istanbul.places.find((x) => x.kind !== 'ovqat' && x.hours <= 2)!;
    const r = dayRoute(istanbul, [act('09:00', p.id)]);
    const free = dayFreeTime({ startDate: '2027-03-12', endDate: '2027-03-12', activities: [] }, r, '2027-03-12');
    expect(free).not.toBeNull();
    expect(dayAreas(r)).toEqual(p.area === '*' ? [] : [p.area]);
  });
});

describe('ko‘p shaharli kun (o‘tish kuni)', () => {
  const sam = CITIES.find((c) => c.id === 'samarqand')!;
  const bux = CITIES.find((c) => c.id === 'buxoro')!;
  const r = dayRoute(sam, [
    act('09:00', sam.places[0].id),
    act('11:00', 'move-0', 'Poyezd · Samarqand → Buxoro'),
    act('14:00', bux.places[0].id),
    act('16:00', bux.places[1].id),
    act('18:00', undefined, 'O‘zim qo‘shgan joy'),
  ]);

  it('har joy o‘z shahri bilan qidiriladi, yo‘l — alohida belgilanadi', () => {
    expect(r.stops.map((s) => s.city?.id)).toEqual(['samarqand', 'samarqand', 'buxoro', 'buxoro', 'buxoro']);
    expect(r.stops[2].query).toMatch(/Bukhara$/);
    expect(r.stops[0].query).toMatch(/Samarkand$/);
    expect(r.stops[1].move).toBe(true);
    expect(r.stops[1].place).toBeNull();
    // O'zim qo'shgan joy — oldingi joy shahrida
    expect(r.stops[4].query).toMatch(/Bukhara$/);
  });

  it('yo‘lga va yo‘ldan — vokzal/aeroportgacha, keyin Buxoro transporti', () => {
    expect(r.legs[0].line).toMatch(/Vokzal yoki aeroport/);
    expect(r.legs[1].line).toMatch(/Vokzal yoki aeroport/);
    expect(r.legs[2]).toEqual(legBetween(bux, bux.places[0].area, bux.places[1].area));
  });
});

describe('kun shahri va yo‘l', () => {
  const trip = {
    startDate: '2027-04-01',
    endDate: '2027-04-05',
    stops: [
      { city: 'samarqand', nights: 2 },
      { city: 'buxoro', nights: 2 },
    ],
  };
  it('dayCityLabel: o‘tish kunida ikki shahar, bitta shaharli safarda — null', () => {
    expect(dayCityLabel(trip, '2027-04-02', null)).toBe('Samarqand');
    expect(dayCityLabel(trip, '2027-04-03', null)).toBe('Samarqand → Buxoro');
    expect(dayCityLabel(trip, '2027-04-05', null)).toBe('Buxoro');
    expect(dayCityLabel({ ...trip, stops: undefined }, '2027-04-02', null)).toBeNull();
  });
  it('transferOf: "move-0" — birinchi o‘tish', () => {
    const t = tripTransfers(trip, null);
    expect(transferOf(t, 'move-0')?.toTitle).toBe('Buxoro');
    expect(transferOf(t, 'move-1')).toBeNull();
    expect(transferOf(t, 'sam-registon')).toBeNull();
  });
});

it('tripMapUrl: shaharlar ketma-ketligi Google Maps yo‘nalishida', () => {
  expect(tripMapUrl(['Samarkand'])).toBeNull();
  const u = tripMapUrl(['Samarkand', 'Bukhara', 'Khiva'])!;
  expect(u).toContain('origin=Samarkand');
  expect(u).toContain('destination=Khiva');
  expect(u).toContain('waypoints=Bukhara');
  expect(u).not.toContain('travelmode');
});

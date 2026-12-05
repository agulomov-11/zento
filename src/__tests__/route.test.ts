import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { TRANSIT } from '../destinations/transit';
import { dayRoute, directionsUrl, formatMin, legBetween, wholeDayUrl } from '../route';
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

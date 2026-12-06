import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import type { City, Place } from '../destinations/types';
import { areaPos, buildItinerary, cityRadius, isFar, km, orderStops, posOf } from '../itinerary';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

const plan = (cityId: string, start: string, end: string, pick: (p: Place) => boolean = (p) => p.priority <= 2, hotelArea?: string) => {
  const c = city(cityId);
  const selected = c.places.filter((p) => p.kind !== 'ovqat' && pick(p)).map((p) => p.id);
  const trip = { activities: [], startDate: start, endDate: end, style: 2 as const, arrival: '11:00', departure: '20:00', hotelArea };
  return { c, selected, it: buildItinerary({ trip, city: c, selected }) };
};

describe('buildItinerary', () => {
  it('har bir tanlangan joy bir marta: yo kunda, yo "sig\'madi" ro\'yxatida', () => {
    for (const c of CITIES) {
      const { selected, it: res } = plan(c.id, '2027-05-03', '2027-05-07', () => true);
      const inDays = res.days.flatMap((d) => d.items.filter((i) => !i.meal).map((i) => i.place.id));
      expect(new Set(inDays).size).toBe(inDays.length);
      const all = [...inDays, ...res.leftover.map((p) => p.id)].sort();
      expect([c.id, all]).toEqual([c.id, [...selected].sort()]);
    }
  });

  it("vaqtlar ketma-ket va kun oralig'ida", () => {
    for (const c of CITIES) {
      const { it: res } = plan(c.id, '2027-05-03', '2027-05-06');
      for (const d of res.days) {
        const times = d.items.map((i) => toMin(i.time));
        expect([c.id, d.date, times]).toEqual([c.id, d.date, [...times].sort((a, b) => a - b)]);
        if (times.length) expect(times[0]).toBeGreaterThanOrEqual(d.window.start);
      }
    }
  });

  it("shahar tashqarisidagi joylar shahar kunlariga aralashmaydi, o'z kunida", () => {
    for (const c of CITIES) {
      const { it: res } = plan(c.id, '2027-05-03', '2027-05-08', () => true);
      for (const d of res.days) {
        const far = d.items.filter((i) => !i.meal && isFar(c, i.place));
        if (far.length) expect([c.id, d.date, d.kind]).toEqual([c.id, d.date, 'far']);
      }
    }
  });

  it("zigzag yo'q: kun ichida uzoqlashib, avvalgi joy yoniga qaytib kelinmaydi", () => {
    const bad: string[] = [];
    for (const c of CITIES) {
      const r = cityRadius(c);
      const { it: res } = plan(c.id, '2027-05-03', '2027-05-07');
      for (const d of res.days) {
        const stops = d.items.filter((i) => !i.meal).map((i) => posOf(c, i.place));
        // A → B → C: B dan C ga qaytish A ga juda yaqin bo'lsa (A–B uzoq bo'lsa) — zigzag
        for (let i = 2; i < stops.length; i++) {
          const [a, b, x] = [stops[i - 2], stops[i - 1], stops[i]];
          if (km(a, b) > r && km(b, x) > r && km(a, x) < km(a, b) / 3) {
            bad.push(`${c.id} ${d.date}: ${d.items.map((it) => it.place.id).join(' → ')}`);
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("ovqat shu kunning yo'lidan uzoq emas (shaharda 6 km, tashqarida 12 km)", () => {
    for (const c of CITIES) {
      const { it: res } = plan(c.id, '2027-05-03', '2027-05-07', () => true);
      for (const d of res.days) {
        // Shahar tashqarisidan qaytgach — mehmonxona yonida ovqatlanish ham to'g'ri
        const stops = [...d.items.filter((i) => !i.meal).map((i) => posOf(c, i.place)), areaPos(c, res.hotelArea)];
        for (const m of d.items.filter((i) => i.meal)) {
          const near = Math.min(...stops.map((s) => km(s, posOf(c, m.place))));
          expect([c.id, m.place.id, near <= (d.kind === 'far' ? 12 : 6)]).toEqual([c.id, m.place.id, true]);
        }
      }
    }
  });

  it('kelgan kuni — mehmonxona yaqinidagi joylar', () => {
    const { c, it: res } = plan('istanbul', '2027-05-03', '2027-05-06');
    expect(res.hotelRecommended).toBe(true);
    const arrival = res.days.find((d) => d.kind === 'arrival');
    const hotel = areaPos(c, res.hotelArea);
    expect(arrival?.items.length).toBeGreaterThan(0);
    for (const i of arrival?.items ?? []) expect(km(hotel, posOf(c, i.place))).toBeLessThanOrEqual(cityRadius(c));
  });

  it('tanlangan mehmonxona hududi saqlanadi', () => {
    const { it: res } = plan('dubai', '2027-05-03', '2027-05-07', () => true, 'Marina');
    expect(res.hotelArea).toBe('Marina');
    expect(res.hotelRecommended).toBe(false);
  });

  it("Dubay: cho'l safari alohida kunda", () => {
    const { it: res } = plan('dubai', '2027-05-03', '2027-05-07', () => true, 'Marina');
    const safari = res.days.find((d) => d.items.some((i) => i.place.id === 'dxb-safari'));
    expect(safari?.kind).toBe('far');
    expect(safari?.items.filter((i) => !i.meal)).toHaveLength(1);
  });
});

describe('orderStops', () => {
  it('ertalabgi joy oldin, kechki joy oxirida', () => {
    const c = city('istanbul');
    const places = ['ist-istiklol', 'ist-topkapi', 'ist-ayasofya']
      .map((id) => c.places.find((p) => p.id === id))
      .filter(Boolean) as Place[];
    const order = orderStops(c, places, posOf(c, places[1])).map((p) => p.time);
    const rank = { ertalab: 0, kunduz: 1, istalgan: 1, kechqurun: 2 } as Record<string, number>;
    expect(order.map((t) => rank[t])).toEqual([...order.map((t) => rank[t])].sort());
  });
});

describe('cityRadius', () => {
  it('ixcham shahar kichik, keng shahar katta (2,5–7 km)', () => {
    expect(cityRadius(city('samarqand'))).toBeLessThan(cityRadius(city('dubai')));
    for (const c of CITIES) {
      expect(cityRadius(c)).toBeGreaterThanOrEqual(2.5);
      expect(cityRadius(c)).toBeLessThanOrEqual(7);
    }
  });
});

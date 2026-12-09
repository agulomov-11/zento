import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { airportFor, PLACE_GEO } from '../destinations/geo';
import { regionOf } from '../planner';
import { MADINA, madinaNights, MAKKA, miqatNote, stopOn, stopRanges, suggestedMadinaNights, umraStart, umraStops } from '../umra';

const city = CITIES.find((c) => c.id === 'makka')!;
const place = (id: string) => city.places.find((p) => p.id === id)!;

describe('Makka va Madina', () => {
  it('Madina joylari Madina guruhida, Makka joylari Makka guruhida', () => {
    for (const id of ['mak-nabawi', 'mak-quba', 'mak-ghamama', 'mak-sabaa', 'mak-miqat']) {
      expect([id, regionOf(city, place(id).area)]).toEqual([id, 1]);
    }
    for (const id of ['mak-haram', 'mak-taneem', 'mak-hira']) {
      expect([id, regionOf(city, place(id).area)]).toEqual([id, 0]);
    }
  });

  it('yangi joylar koordinatasi o‘z shahri yonida', () => {
    const near = (id: string, [lat, lon]: [number, number]) => {
      const [a, b] = PLACE_GEO[id];
      return Math.hypot(a - lat, b - lon) < 0.25;
    };
    expect(near('mak-miqat', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-sabaa', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-ghamama', PLACE_GEO['mak-nabawi'])).toBe(true);
    expect(near('mak-taneem', PLACE_GEO['mak-haram'])).toBe(true);
  });

  it('har guruhning o‘z aeroporti: Makka — JED, Madina — MED', () => {
    expect(airportFor('makka', 0)?.code).toBe('JED');
    expect(airportFor('makka', 1)?.code).toBe('MED');
    expect(airportFor('istanbul', 1)?.code).toBe('IST');
  });
});

describe('Umra bosqichlari', () => {
  const trip = { startDate: '2027-01-02', endDate: '2027-01-09' }; // 7 kecha

  it('Madinaga ~40% kecha tavsiya qilinadi, Makkaga kamida 1 qoladi', () => {
    expect(suggestedMadinaNights(7)).toBe(3);
    expect(suggestedMadinaNights(2)).toBe(1);
    expect(suggestedMadinaNights(1)).toBe(0);
  });

  it('avval Madina: Madina 3 kecha, keyin Makka 4 kecha, o‘tish kuni ikkalasida', () => {
    const stops = umraStops(trip, 'madina', 3)!;
    expect(stops.map((s) => [s.region, s.nights, s.hotelArea])).toEqual([
      [MADINA, 3, 'Masjid an-Nabaviy'],
      [MAKKA, 4, 'Masjid al-Haram'],
    ]);
    const r = stopRanges({ ...trip, stops });
    expect(r.map((s) => [s.start, s.end])).toEqual([
      ['2027-01-02', '2027-01-05'],
      ['2027-01-05', '2027-01-09'],
    ]);
    expect(umraStart({ stops })).toBe('madina');
    expect(madinaNights({ stops })).toBe(3);
    // O'tish kuni — keyingi bosqich (Makka)
    expect(stopOn({ ...trip, stops }, '2027-01-05')?.region).toBe(MAKKA);
    expect(stopOn({ ...trip, stops }, '2027-01-03')?.region).toBe(MADINA);
  });

  it('avval Makka; Madina 0 kecha — bosqichlarsiz', () => {
    expect(umraStops(trip, 'makka', 2)!.map((s) => s.region)).toEqual([MAKKA, MADINA]);
    expect(umraStops(trip, 'makka', 0)).toBeUndefined();
    expect(umraStart({})).toBe('makka');
  });

  it('sanalar qisqarsa — oxirgi bosqich qolgan kunlarni oladi', () => {
    const stops = umraStops(trip, 'madina', 3)!;
    const r = stopRanges({ startDate: '2027-01-02', endDate: '2027-01-04', stops });
    expect(r.map((s) => [s.region, s.start, s.end])).toEqual([
      [MADINA, '2027-01-02', '2027-01-04'],
      [MAKKA, '2027-01-04', '2027-01-04'],
    ]);
  });

  it('miqot: Madinadan — Zulhulayfa, to‘g‘ri Jiddaga — samolyotda', () => {
    expect(miqatNote('madina')).toMatch(/Zulhulayfa/);
    expect(miqatNote('makka')).toMatch(/Jidda/);
  });
});

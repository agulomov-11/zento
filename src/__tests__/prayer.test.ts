import { describe, expect, it, jest } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { calcTripPrayers, computeDay, loadTripPrayers, parseAladhan, prayerKey, tripPrayerTimes, utcOffset } from '../prayer';
import { umraStops } from '../umra';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const near = (got: string, want: string, tol: number) => Math.abs(min(got) - min(want)) <= tol;

const MWL = { id: 3, fajr: 18, isha: 17 };
const UMM = { id: 4, fajr: 18.5, isha: { min: 90 } };
const DIYANET = { id: 13, fajr: 18, isha: 17 };

describe('telefonda hisoblash', () => {
  it('Makka, 1-yanvar 2027 (Umm al-Quro): quyosh, peshin, shom aniq; bomdod va xufton yaqin', () => {
    const t = computeDay({ date: '2027-01-01', pos: [21.4225, 39.8262], method: UMM, school: 0, tz: 'Asia/Riyadh', utc: 3 });
    // [bomdod, quyosh, peshin, asr, shom, xufton]
    const want = ['05:38', '06:58', '12:25', '15:31', '17:52', '19:22'];
    t.forEach((x, i) => expect([i, near(x, want[i], i === 0 || i === 5 ? 6 : 4)]).toEqual([i, true]));
    // Xufton — shomdan 90 daqiqa keyin
    expect(min(t[5]) - min(t[4])).toBe(90);
  });

  it('Hanafiy asr standartdan kechroq', () => {
    const base = { date: '2027-01-01', pos: [41.0, 69.0] as [number, number], method: MWL, tz: 'Asia/Samarkand', utc: 5 };
    expect(min(computeDay({ ...base, school: 1 })[3])).toBeGreaterThan(min(computeDay({ ...base, school: 0 })[3]) + 20);
  });

  it('Istanbul yozda yozgi vaqt bilan (UTC+3), tartib to‘g‘ri', () => {
    const t = computeDay({ date: '2027-06-21', pos: [41.0082, 28.9784], method: DIYANET, school: 1, tz: 'Europe/Istanbul', utc: 3 });
    expect(near(t[1], '05:33', 4)).toBe(true);
    expect(near(t[4], '20:40', 4)).toBe(true);
    expect(t.map(min)).toEqual([...t.map(min)].sort((a, b) => a - b));
  });

  it('Xelsinki iyunda: tun qisqa — bomdod va xufton baribir chiqadi, tartib buzilmaydi', () => {
    const t = computeDay({ date: '2027-06-21', pos: [60.17, 24.94], method: MWL, school: 1, tz: 'Europe/Helsinki', utc: 2 });
    expect(t.every((x) => /^\d{2}:\d{2}$/.test(x))).toBe(true);
    // Xufton yarim tundan keyin bo'lishi mumkin: farqni sutka bo'yicha o'lchaymiz
    const gap = (a: string, b: string) => (min(b) - min(a) + 1440) % 1440;
    expect(gap(t[0], t[1])).toBeGreaterThan(30);
    expect(gap(t[0], t[1])).toBeLessThan(240);
    expect(gap(t[4], t[5])).toBeGreaterThan(30);
    expect(gap(t[4], t[5])).toBeLessThan(240);
  });

  it('vaqt mintaqasi: Parijda qishda +1, yozda +2', () => {
    expect(utcOffset('Europe/Paris', '2027-01-10', 1)).toBe(1);
    expect(utcOffset('Europe/Paris', '2027-07-10', 1)).toBe(2);
    expect(utcOffset(undefined, '2027-07-10', 5)).toBe(5);
  });
});

const trip = { startDate: '2027-01-02', endDate: '2027-01-09' };

describe('safar uchun', () => {
  it('Umra safarida Madina kunlari Madina vaqtida, Makka kunlari — Makka', () => {
    const t = { ...trip, stops: umraStops(trip, 'madina', 3) };
    const p = calcTripPrayers(t, city('makka'));
    expect(Object.keys(p.days)).toHaveLength(8);
    // Madina shimolda va g'arbroqda: yanvarda quyosh kechroq chiqadi
    expect(min(p.days['2027-01-03'][1])).toBeGreaterThan(min(p.days['2027-01-07'][1]));
    expect(p.source).toBe('calc');
  });

  it('kalit: bosqichlar yoki sanalar o‘zgarsa — boshqa', () => {
    const a = prayerKey(trip, city('makka'));
    const b = prayerKey({ ...trip, stops: umraStops(trip, 'madina', 3) }, city('makka'));
    const c = prayerKey({ ...trip, endDate: '2027-01-10' }, city('makka'));
    expect(new Set([a, b, c]).size).toBe(3);
  });

  it('saqlangani mos bo‘lsa — o‘sha ishlatiladi, aks holda hisoblanadi', () => {
    const c = city('istanbul');
    const saved = { key: prayerKey(trip, c), source: 'aladhan' as const, days: {} };
    expect(tripPrayerTimes({ ...trip, prayers: saved }, c)).toBe(saved);
    expect(tripPrayerTimes({ ...trip, prayers: { ...saved, key: 'eski' } }, c).source).toBe('calc');
  });
});

const aladhanMonth = (y: number, m: number, days: number) => ({
  code: 200,
  data: Array.from({ length: days }, (_, i) => ({
    timings: {
      Fajr: '05:40 (+03)',
      Sunrise: '07:00 (+03)',
      Dhuhr: '12:27 (+03)',
      Asr: '15:33 (+03)',
      Maghrib: '17:55 (+03)',
      Isha: '19:25 (+03)',
    },
    date: { gregorian: { date: `${String(i + 1).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}` } },
  })),
});

describe('internetdan (Aladhan)', () => {
  it('javobni o‘qiydi', () => {
    const d = parseAladhan(aladhanMonth(2027, 1, 31));
    expect(d['2027-01-05']).toEqual(['05:40', '07:00', '12:27', '15:33', '17:55', '19:25']);
    expect(parseAladhan({ data: 'xato' })).toEqual({});
  });

  it('Umra safari: har shahar va oy uchun bitta so‘rov, usul 4, asr standart', async () => {
    const fetcher = jest.fn(async (url: string) => ({ ok: true, json: async () => aladhanMonth(2027, 1, 31) }));
    const t = { ...trip, stops: umraStops(trip, 'madina', 3) };
    const p = await loadTripPrayers(t, city('makka'), fetcher);
    expect(p.source).toBe('aladhan');
    expect(fetcher).toHaveBeenCalledTimes(2); // Madina va Makka
    const url = fetcher.mock.calls[0][0] as string;
    expect(url).toMatch(/^https:\/\/api\.aladhan\.com\/v1\/calendar\/2027\/1\?/);
    expect(url).toMatch(/method=4&school=0/);
    expect(p.days['2027-01-09'][4]).toBe('17:55');
  });

  it('internet bo‘lmasa — telefonda hisoblanadi', async () => {
    const fetcher = jest.fn(async () => {
      throw new Error('offline');
    });
    const p = await loadTripPrayers(trip, city('istanbul'), fetcher);
    expect(p.source).toBe('calc');
    expect(Object.keys(p.days)).toHaveLength(8);
    expect(p.days['2027-01-02'].every((x) => /^\d{2}:\d{2}$/.test(x))).toBe(true);
  });

  it('Samarqandda Hanafiy asr (school=1)', async () => {
    const fetcher = jest.fn(async (url: string) => ({ ok: true, json: async () => aladhanMonth(2027, 1, 31) }));
    await loadTripPrayers(trip, city('samarqand'), fetcher);
    expect(fetcher.mock.calls[0][0]).toMatch(/method=3&school=1/);
  });
});

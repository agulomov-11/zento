import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { daysNeeded, splitNights, stopDaysNeeded, tripDaysNeeded } from '../daysNeeded';

const city = (id: string) => CITIES.find((c) => c.id === id)!;

describe('Necha kun yetadi', () => {
  it('har shahar uchun eng kam va qulay kunlar: 1..10, qulay ≥ eng kam', () => {
    for (const c of CITIES) {
      const d = daysNeeded(c);
      expect(d.min).toBeGreaterThanOrEqual(1);
      expect(d.comfy).toBeGreaterThanOrEqual(d.min);
      expect(d.comfy).toBeLessThanOrEqual(c.regions ? 20 : 10);
    }
    // Katta shahar kichigidan ko'proq kun talab qiladi
    expect(daysNeeded(city('istanbul')).comfy).toBeGreaterThan(daysNeeded(city('xiva')).comfy);
  });

  it('Umra: Makka va Madina alohida, jami — ikkalasi', () => {
    const mk = stopDaysNeeded({ city: 'makka', region: 0 })!;
    const md = stopDaysNeeded({ city: 'makka', region: 1 })!;
    expect(daysNeeded(city('makka'))).toEqual({ min: mk.min + md.min, comfy: mk.comfy + md.comfy });
    expect(stopDaysNeeded({ city: 'yoq' })).toBeNull();
  });

  it('kechalar shaharlarga qulay kunlarga mutanosib bo‘linadi, jami saqlanadi', () => {
    const stops = [
      { city: 'istanbul', nights: 1, hotelArea: 'Sultonahmad' },
      { city: 'xiva', nights: 6 },
    ];
    const out = splitNights(stops, 7);
    expect(out.reduce((n, s) => n + s.nights, 0)).toBe(7);
    expect(out[0].nights).toBeGreaterThan(out[1].nights);
    expect(out[0].hotelArea).toBe('Sultonahmad');
    // Kecha shaharlardan kam — o'zgarmaydi
    expect(splitNights(stops, 1)).toBe(stops);
    expect(tripDaysNeeded(stops).comfy).toBe(daysNeeded(city('istanbul')).comfy + daysNeeded(city('xiva')).comfy);
  });
});

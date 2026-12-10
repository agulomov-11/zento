/**
 * "Necha kun yetadi": shahardagi joylarni ko'rish uchun eng kam va qulay kunlar (kechalar).
 * Eng kam — faqat "albatta ko'ring" (1-darajali) joylar, kun zich; qulay — 1 va 2-darajalilar, shoshilmasdan.
 */
import { CITIES } from './destinations/data';
import { City } from './destinations/types';
import { demand } from './itinerary';
import { fitStops } from './stops';
import { Stop } from './types';
import { regionCity } from './umraPlan';

/** Zich kunda sayr uchun (ovqat va namozsiz), daqiqa */
const PACKED_DAY = 8 * 60;
/** Shoshilmasdan */
const EASY_DAY = 6 * 60;
const MAX_DAYS = 10;

export type DaysNeeded = { min: number; comfy: number };

const clamp = (n: number) => Math.max(1, Math.min(MAX_DAYS, n));

function plain(c: City): DaysNeeded {
  const sights = c.places.filter((p) => p.kind !== 'ovqat' && p.area !== '*');
  const sum = (prio: number) => sights.filter((p) => p.priority <= prio).reduce((n, p) => n + demand(p), 0);
  const min = clamp(Math.ceil(sum(1) / PACKED_DAY));
  return { min, comfy: Math.max(min, clamp(Math.ceil(sum(2) / EASY_DAY))) };
}

/** Shahar uchun kunlar; qismli shaharda (Umra: Makka va Madina) — bitta qism yoki hammasi jami */
export function daysNeeded(city: City, region?: number): DaysNeeded {
  if (!city.regions) return plain(city);
  if (region !== undefined) return plain(regionCity(city, region));
  return city.regions
    .map((_, i) => plain(regionCity(city, i)))
    .reduce((a, b) => ({ min: a.min + b.min, comfy: a.comfy + b.comfy }), { min: 0, comfy: 0 });
}

/** Bosqich uchun (shahar topilmasa — null) */
export function stopDaysNeeded(s: Pick<Stop, 'city' | 'region'>): DaysNeeded | null {
  const c = CITIES.find((x) => x.id === s.city);
  return c ? daysNeeded(c, c.regions ? (s.region ?? 0) : undefined) : null;
}

/**
 * Kechalarni shaharlarga o'zi bo'ladi: har shaharning qulay kunlariga mutanosib (har biriga kamida 1).
 * Kecha shaharlardan kam bo'lsa — o'zgarmaydi.
 */
export function splitNights(stops: Stop[], nights: number): Stop[] {
  if (stops.length < 2 || nights < stops.length) return stops;
  const weighted = stops.map((s) => ({ ...s, nights: stopDaysNeeded(s)?.comfy ?? 2 }));
  return fitStops(weighted, nights) ?? stops;
}

/** Hamma shaharlar uchun jami */
export function tripDaysNeeded(stops: Pick<Stop, 'city' | 'region'>[]): DaysNeeded {
  return stops
    .map((s) => stopDaysNeeded(s) ?? { min: 1, comfy: 2 })
    .reduce((a, b) => ({ min: a.min + b.min, comfy: a.comfy + b.comfy }), { min: 0, comfy: 0 });
}

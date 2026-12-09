import { City } from './destinations/types';
import { FlightQuery, FlightResult, searchFlights } from './flights';
import { Trip } from './types';
import { todayISO } from './utils';

export type FlightPatch = Partial<Pick<Trip, 'flightPrice' | 'flightSource' | 'flightId' | 'flightCheckedAt'>>;

/** Ilova ochilganda: oxirgi tekshiruvdan shuncha vaqt o'tgan bo'lsa */
export const CHECK_ON_START = 6 * 3600_000;
/** Safar ochilganda */
export const CHECK_ON_OPEN = 30 * 60_000;

/**
 * Aviabilet narxini internetdan yangilash mumkinmi: safar hali boshlanmagan, narx qo'lda
 * kiritilmagan va manzilga uchish kerak. Eski safarlardagi manbasi noma'lum narx — qo'lda deb olinadi.
 */
export function canCheckFlight(trip: Trip, city: City | null, from: string, today = todayISO()): boolean {
  if (!city?.iata || city.iata === from) return false;
  if (trip.flightSource === 'manual') return false;
  if (trip.flightPrice !== undefined && !trip.flightSource) return false;
  return trip.startDate > today && trip.endDate >= trip.startDate;
}

export const flightCheckDue = (trip: Trip, maxAge: number, now = Date.now()) => now - (trip.flightCheckedAt ?? 0) >= maxAge;

/**
 * Narxni qayta so'raydi. Tanlangan reys hali sotuvda bo'lsa — uning yangi narxi; sanalar o'zgargan
 * bo'lsa — eng arzon reys. Server javob bermasa (namuna reyslar) — null, hech narsa o'zgarmaydi.
 */
export async function checkFlight(
  trip: Trip,
  city: City,
  from: string,
  search: (q: FlightQuery) => Promise<FlightResult> = (q) => searchFlights(q),
  now = Date.now(),
): Promise<FlightPatch | null> {
  const r = await search({ from, city, depart: trip.startDate, ret: trip.endDate });
  if (r.sample) return null;
  const checked = { flightCheckedAt: now };
  if (trip.flightSource === 'picked' && trip.flightId) {
    const same = r.flights.find((f) => f.id === trip.flightId);
    if (same) return { ...checked, flightPrice: same.price };
    // Reys topilmadi, lekin sanalar o'sha — narx qoladi (kesh to'liq bo'lmasligi mumkin)
    if (trip.flightId.includes(trip.startDate)) return checked;
  }
  const cheapest = r.flights[0];
  if (!cheapest) return trip.flightSource === 'auto' ? { ...checked, flightPrice: undefined, flightSource: undefined } : checked;
  return { ...checked, flightPrice: cheapest.price, flightSource: 'auto', flightId: undefined };
}

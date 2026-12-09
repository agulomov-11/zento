import { City } from './destinations/types';
import { cityPrices, countryFees, hotelArea, intercityPrice, MADINA, priceTable } from './destinations/prices';
import { estimateFlightUsd } from './flights';
import { Trip } from './types';
import { stopRanges, tripNights } from './umra';
import { daysBetween } from './utils';

export const travelersOf = (t: Pick<Trip, 'travelers'>) => Math.max(1, Math.round(t.travelers ?? 1));
/** Xonalar: berilmagan bo'lsa — har 2 kishiga bitta */
export const roomsOf = (t: Pick<Trip, 'travelers' | 'rooms'>) => Math.max(1, Math.round(t.rooms ?? Math.ceil(travelersOf(t) / 2)));

export type CostKey = 'flight' | 'hotel' | 'food' | 'sights' | 'transport' | 'docs';

export type CostLine = {
  key: CostKey;
  /** Hammaga, dollarda */
  usd: number;
  /** Taxminiy (foydalanuvchi kiritmagan / reys tanlanmagan) */
  estimate: boolean;
};

export type TripCost = {
  lines: CostLine[];
  total: number;
  perPerson: number;
  travelers: number;
  rooms: number;
  nights: number;
  days: number;
  /** Bir kishi uchun aviabilet (borish-qaytish) */
  flightEach: number;
  /** Aviabilet narxi qayerdan: taxminiy (masofaga qarab), eng arzon reys, tanlangan reys yoki qo'lda */
  flightKind: 'estimate' | 'auto' | 'picked' | 'manual';
  /** O'rtacha bir xona-kecha narxi */
  hotelNight: number;
  /** Bir kishi uchun viza */
  visaEach: number;
  /** Viza/sug'urta izohi (birinchi davlat bo'yicha) */
  docsNote: string;
};

/** Bir mehmonxonada turish: bosqichsiz safarda bitta, Umra'da ikkita (Madina va Makka) */
export type HotelStay = {
  /** Bosqich raqami (bosqichsiz safarda — null) */
  stop: number | null;
  /** Bazadagi shahar id (Madina ham "makka") */
  cityId: string;
  /** Narx jadvali kaliti (Madina — "madina") */
  key: string;
  area?: string;
  checkin: string;
  checkout: string;
  nights: number;
  /** O'tkaziladigan kunlar (ovqat, transport uchun) */
  days: number;
  /** Bir xona, bir kecha, dollarda: kiritilgan yoki taxminiy (shahar, uslub va hudud bo'yicha) */
  night: number;
  /** Shahar va uslub bo'yicha o'rtacha (hududsiz) */
  cityNight: number;
  manual: boolean;
};

/** Safardagi mehmonxonalar: qayerda, qaysi sanalarda va bir kechasi qancha */
export function hotelStays(trip: Trip, city: City): HotelStay[] {
  const style = (trip.style ?? 2) - 1;
  const stay = (s: Omit<HotelStay, 'night' | 'cityNight' | 'manual'>, manual: number | undefined): HotelStay => {
    const cityNight = cityPrices(s.key).hotel[style];
    const factor = hotelArea(s.cityId, s.area)?.factor ?? 1;
    // Narx 5 dollargacha yaxlitlanadi — "taxminiy" ekanligi ko'rinib tursin
    return { ...s, cityNight, night: manual ?? Math.round((cityNight * factor) / 5) * 5, manual: manual !== undefined };
  };
  const ranges = stopRanges(trip);
  if (!ranges.length) {
    const nights = tripNights(trip);
    return [
      stay(
        {
          stop: null,
          cityId: city.id,
          key: city.id,
          area: trip.hotelArea,
          checkin: trip.startDate,
          checkout: trip.endDate,
          nights,
          days: nights + 1,
        },
        trip.hotelPrice,
      ),
    ];
  }
  return ranges.map((r, i) => {
    const nights = Math.max(0, daysBetween(r.start, r.end));
    const key = r.city === 'makka' && r.region === 1 ? MADINA : r.city;
    // O'tish kuni oldingi bosqichda hisoblanadi; oxirgi bosqich — ketish kuni bilan
    const days = nights + (i === ranges.length - 1 ? 1 : 0);
    return stay({ stop: i, cityId: r.city, key, area: r.hotelArea, checkin: r.start, checkout: r.end, nights, days }, r.hotelPrice);
  });
}

/**
 * Safarning taxminiy umumiy narxi (dollarda): aviabilet × kishi, mehmonxona (kecha × xona),
 * ovqat va shahar ichidagi yo'l (kun × kishi), rejadagi joylarga kirish, viza va sug'urta.
 * Bazada yo'q manzil uchun — null.
 */
export function tripCost(trip: Trip, city: City | null, from = 'TAS'): TripCost | null {
  if (!city) return null;
  const style = (trip.style ?? 2) - 1;
  const people = travelersOf(trip);
  const rooms = roomsOf(trip);
  const segs = hotelStays(trip, city);
  const nights = segs.reduce((n, s) => n + s.nights, 0);
  const days = segs.reduce((n, s) => n + s.days, 0);
  const cars = Math.ceil(people / 4);

  const flightEach = trip.flightPrice ?? estimateFlightUsd(from, city);
  const hotel = segs.reduce((sum, s) => sum + s.night * s.nights * rooms, 0);
  const food = segs.reduce((sum, s) => sum + cityPrices(s.key).food[style] * s.days * people, 0);
  const sightsEach = trip.activities.filter((a) => a.kind !== 'ovqat' && a.cost && a.cost > 0).reduce((s, a) => s + (a.cost ?? 0), 0);

  const first = cityPrices(segs[0].key);
  const last = cityPrices(segs[segs.length - 1].key);
  let intercity = 0;
  for (let i = 1; i < segs.length; i++) intercity += intercityPrice(segs[i - 1].key, segs[i].key);
  const transport =
    segs.reduce((sum, s) => sum + cityPrices(s.key).transport * s.days * people, 0) +
    (first.airportTaxi + last.airportTaxi) * cars +
    intercity * people;

  const fees = countryFees(first.country);
  const docs = fees.visa * people + (fees.insurance ? priceTable().insurancePerDay * days * people : 0);

  const lines: CostLine[] = [
    { key: 'flight', usd: flightEach * people, estimate: trip.flightPrice === undefined },
    { key: 'hotel', usd: hotel, estimate: !segs.every((s) => s.manual) },
    { key: 'food', usd: food, estimate: true },
    { key: 'sights', usd: sightsEach * people, estimate: false },
    { key: 'transport', usd: transport, estimate: true },
    { key: 'docs', usd: docs, estimate: true },
  ];
  const total = lines.reduce((s, l) => s + l.usd, 0);
  return {
    lines,
    total,
    perPerson: total / people,
    travelers: people,
    rooms,
    nights,
    days,
    flightEach,
    // Internetda hali tekshirilmagan "eng arzon" (namuna reys) — taxminiy
    flightKind:
      trip.flightPrice === undefined || (trip.flightSource === 'auto' && !trip.flightCheckedAt)
        ? 'estimate'
        : (trip.flightSource ?? 'manual'),
    hotelNight: nights ? hotel / nights / rooms : 0,
    visaEach: fees.visa,
    docsNote: fees.note,
  };
}

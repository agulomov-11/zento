/**
 * Butun safar rejasi:
 *  - bitta shahar — oddiy reja (buildItinerary);
 *  - Umra (Madina va Makka) — Umra tuzuvchisi (umraPlan.ts);
 *  - boshqa bosqichli safar (Samarqand → Buxoro → Xiva, Istanbul → Dubay) — har bosqich o'z shahri va
 *    mehmonxonasi bilan alohida tuziladi, o'tish kuni birlashadi: ertalab eski shaharda, so'ng yo'l
 *    (poyezd, avtobus, samolyot), kechqurun yangi shaharda.
 */
import { Place } from './destinations/types';
import { CITY_TZ } from './flights';
import { tr } from './i18n';
import { buildItinerary, cityCenter, Itinerary, ItineraryInput, Stay } from './itinerary';
import { formatMin } from './route';
import { stopCity, stopRanges } from './stops';
import { MODE_ICON, MODE_LABEL, Transfer, tripTransfers } from './transfers';
import { Stop, Trip } from './types';
import { UMRA_CITY } from './umra';
import { buildUmraItinerary, Extra, mergeStages, regionCity } from './umraPlan';

type TripInput = ItineraryInput & { trip: ItineraryInput['trip'] & { stops?: Stop[] } };

/** Yo'lga chiqish (mahalliy vaqt, daqiqa): samolyot — 12:00, uzoq yo'l (8 soatdan ko'p) — 08:00, qolgani — 11:00 */
export function departMin(t: Transfer): number {
  if (t.chosen.mode === 'flight') return 12 * 60;
  return t.chosen.min > 8 * 60 ? 8 * 60 : 11 * 60;
}

/** Yetib kelish (borilgan shahar vaqti bilan): yo'l vaqti va soat mintaqalari farqi */
export function arriveMin(t: Transfer, fromCity: string, toCity: string): number {
  const a = CITY_TZ[fromCity]?.utc;
  const b = CITY_TZ[toCity]?.utc;
  const shift = a !== undefined && b !== undefined ? (b - a) * 60 : 0;
  return departMin(t) + t.chosen.min + shift;
}

const hm = (min: number) => {
  const m = Math.max(0, Math.min(Math.ceil(min / 5) * 5, 23 * 60 + 55));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Rejadagi yo'l: "Poyezd: Samarqand → Buxoro" (narxi safar narxidagi transportda — bu yerda 0) */
export function transferPlace(t: Transfer): Place {
  const o = t.chosen;
  return {
    id: `move-${t.to - 1}`,
    name: tr('{mode} · {from} → {to}', { mode: tr(MODE_LABEL[o.mode]), from: t.fromTitle, to: t.toTitle }),
    kind: 'sayr',
    area: '*',
    hours: o.min / 60,
    cost: 0,
    time: 'kunduz',
    priority: 1,
    tip: [o.name ? tr(o.name) : '', `~${formatMin(o.min)}`, o.estimate ? tr('taxminiy') : ''].filter(Boolean).join(' · '),
    icon: MODE_ICON[o.mode],
    ...(o.url ? { ticket: o.url } : {}),
  };
}

/** Bosqichli safar (Umra'dan tashqari): har bosqich alohida, o'tish kunlari birlashadi */
function buildStaged(input: TripInput): Itinerary {
  const { trip, city } = input;
  const ranges = stopRanges(trip);
  const transfers = tripTransfers(trip, city);
  const extras = new Map<string, Extra>();
  const stays: Stay[] = [];
  const parts: Itinerary[] = [];

  ranges.forEach((r, k) => {
    const c = stopCity(r, city) ?? city;
    const sub = c.regions ? regionCity(c, r.region ?? 0) : c;
    const tin = transfers.find((t) => t.to === k);
    const tout = transfers.find((t) => t.to === k + 1);
    const prev = ranges[k - 1];
    const next = ranges[k + 1];
    // Kelish va ketish: birinchi/oxirgi bosqich — reys vaqti; o'rtadagilari — shaharlararo yo'l vaqti
    const arrival = k === 0 ? trip.arrival : tin && prev ? hm(arriveMin(tin, prev.city, r.city)) : undefined;
    const departure = k === ranges.length - 1 ? trip.departure : tout ? hm(departMin(tout)) : undefined;
    // Samolyot — aeroport (standart); yerdan — shahar markazidagi vokzal/bekat
    const ground = (t?: Transfer) => (t && t.chosen.mode !== 'flight' ? { pos: cityCenter(sub), station: true as const } : undefined);

    if (tout && next) {
      const day = extras.get(r.end) ?? { items: [], notes: [] };
      day.items.push({ key: `t-${tout.to}-${r.end}`, place: transferPlace(tout), time: hm(departMin(tout)) });
      extras.set(r.end, day);
    }

    const part = buildItinerary({
      ...input,
      trip: { ...trip, startDate: r.start, endDate: r.end, arrival, departure, hotelArea: r.hotelArea },
      city: sub,
      arrive: k === 0 ? undefined : ground(tin),
      leave: k === ranges.length - 1 ? undefined : ground(tout),
    });
    stays.push({ region: r.region ?? 0, city: c.id, area: part.hotelArea, start: r.start, end: r.end });
    parts.push(part);
  });

  return mergeStages(parts, extras, stays);
}

/** Safar rejasi: bosqichlarga qarab qaysi tuzuvchi kerakligini tanlaydi */
export function buildTripItinerary(input: TripInput): Itinerary {
  const ranges = stopRanges(input.trip);
  if (ranges.length < 2) return buildItinerary(input);
  if (ranges.every((r) => r.city === UMRA_CITY) && input.city.id === UMRA_CITY) return buildUmraItinerary(input);
  return buildStaged(input);
}

/** Har bosqichga reja tanlagan (yoki tavsiya qilgan) mehmonxona hududi yoziladi */
export function withHotels(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, plan: Itinerary): Trip['stops'] {
  if (!trip.stops || !plan.stays) return trip.stops;
  const ranges = stopRanges(trip);
  return trip.stops.map((s, i) => {
    const area = plan.stays?.[ranges.findIndex((r) => r.index === i)]?.area;
    return area ? { ...s, hotelArea: area } : s;
  });
}

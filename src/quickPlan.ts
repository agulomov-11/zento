/**
 * Oson boshlash: yangi safar uchun bir bosishda butun reja — "albatta ko'ring" joylar kunlarga bo'linadi,
 * mehmonxona hududi tavsiya qilinadi, Umra'da Madina va Makka kechalari o'zi bo'linadi.
 * Keyin har kunni alohida o'zgartirish mumkin (rejadagi kabi).
 */
import { applyPlan, fitsStyle } from './planner';
import { isMultiCity, tripCities, tripCity } from './stops';
import { buildTripItinerary, withHotels } from './tripPlan';
import { Itinerary } from './itinerary';
import { Trip } from './types';
import { isUmraCity, suggestedMadinaNights, tripNights, UMRA_COVERED, umraStops } from './umra';

export function quickPlan(trip: Trip): Trip {
  const city = tripCity(trip);
  if (!city) return trip;
  const umra = isUmraCity(city);
  const stops = umra && !trip.stops ? umraStops(trip, 'madina', suggestedMadinaNights(tripNights(trip))) : trip.stops;
  const cities = !umra && isMultiCity(trip) ? tripCities(trip) : [city];
  const style = trip.style ?? 2;
  const staged = umra && !!stops;
  const pool = cities
    .flatMap((c) => c.places)
    .filter((p) => p.kind !== 'ovqat' && fitsStyle(p, style) && !(staged && UMRA_COVERED.includes(p.id)));
  const input = { ...trip, stops };
  const build = (max: number) =>
    buildTripItinerary({ trip: input, city, selected: pool.filter((p) => p.priority <= max).map((p) => p.id) });
  // Avval "albatta ko'ring" joylar; bo'sh kun qolsa — keyingi muhimlikdagilar ham (lekin oldingi joylar tushib qolmasin)
  let plan = build(1);
  for (const max of [2, 3]) {
    if (!emptyDays(plan)) break;
    const next = build(max);
    const had = placeIds(plan);
    if (emptyDays(next) >= emptyDays(plan) || [...had].some((id) => !placeIds(next).has(id))) break;
    plan = next;
  }
  const base: Trip = { ...trip, hotelArea: trip.hotelArea ?? plan.hotelArea, stops: withHotels(input, plan) };
  return plan.days.filter((d) => d.items.length).reduce((t, d) => applyPlan(t, d.date, d.items), base);
}

const sights = (d: Itinerary['days'][number]) => d.items.filter((i) => !i.meal && !i.prayer);
const emptyDays = (plan: Itinerary) => plan.days.filter((d) => !sights(d).length).length;
const placeIds = (plan: Itinerary) => new Set(plan.days.flatMap((d) => sights(d).map((i) => i.place.id)));

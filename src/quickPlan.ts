/**
 * Oson boshlash: yangi safar uchun bir bosishda butun reja — "albatta ko'ring" joylar kunlarga bo'linadi,
 * mehmonxona hududi tavsiya qilinadi, Umra'da Madina va Makka kechalari o'zi bo'linadi.
 * Keyin har kunni alohida o'zgartirish mumkin (rejadagi kabi).
 */
import { applyPlan, fitsStyle } from './planner';
import { isMultiCity, tripCities, tripCity } from './stops';
import { buildTripItinerary, withHotels } from './tripPlan';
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
  const selected = cities
    .flatMap((c) => c.places)
    .filter((p) => p.kind !== 'ovqat' && p.priority === 1 && fitsStyle(p, style) && !(staged && UMRA_COVERED.includes(p.id)))
    .map((p) => p.id);
  const input = { ...trip, stops };
  const plan = buildTripItinerary({ trip: input, city, selected });
  const base: Trip = { ...trip, hotelArea: trip.hotelArea ?? plan.hotelArea, stops: withHotels(input, plan) };
  return plan.days.filter((d) => d.items.length).reduce((t, d) => applyPlan(t, d.date, d.items), base);
}

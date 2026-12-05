import { Activity } from '../types';
import { City, Place } from '../destinations/types';
import { MAP_NAMES } from '../destinations/transit';
import { matchCity } from '../planner';
import { getLang, tr } from './index';
import { PLACES_EN } from './places.en';
import { PLACES_RU } from './places.ru';
import { CITIES_TR } from './cities';

/*
 * Bazadagi ma'lumotlarning tarjimasi: joy nomi, izohi, maslahati; shahar nomi, davlati, tavsifi.
 * Hudud, transport va boshqa matnlar — umumiy lug'atda (tr orqali).
 * Kirill — o'zbekchadan avtomatik.
 */

/** [nom (null — o'zgarmaydi), izoh, maslahat] */
export type PlaceTr = [string | null, string | null, string | null];

const PLACES: Record<'ru' | 'en', Record<string, PlaceTr>> = { ru: PLACES_RU, en: PLACES_EN };

function pick(p: Place, i: 0 | 1 | 2, uz: string): string {
  const lang = getLang();
  if (lang === 'ru' || lang === 'en') return PLACES[lang][p.id]?.[i] ?? (i === 0 && lang === 'en' ? (p.map ?? MAP_NAMES[p.id] ?? uz) : uz);
  return tr(uz);
}

export const placeName = (p: Place) => pick(p, 0, p.name);
export const placeDesc = (p: Place) => (p.desc ? pick(p, 1, p.desc) : undefined);
export const placeTip = (p: Place) => pick(p, 2, p.tip);

/** Shahar: { ru: [nom, davlat, tavsif], en: [...] } */
export type CityTr = { ru: [string, string, string]; en: [string, string, string] };

function cityPick(c: Pick<City, 'id'>, i: 0 | 1 | 2, uz: string): string {
  const lang = getLang();
  if (lang === 'ru' || lang === 'en') return CITIES_TR[c.id]?.[lang][i] ?? uz;
  return tr(uz);
}

export const cityName = (c: Pick<City, 'id' | 'name'>) => cityPick(c, 0, c.name);
export const countryName = (c: Pick<City, 'id' | 'country'>) => cityPick(c, 1, c.country);
export const cityIntro = (c: Pick<City, 'id' | 'intro'>) => cityPick(c, 2, c.intro);

/** Hudud nomi ("*" — hududsiz) */
export const areaName = (area: string) => (area === '*' ? '' : tr(area));

/**
 * Rejadagi ish nomi: bazadagi joydan qo'shilgan bo'lsa va foydalanuvchi nomini o'zgartirmagan bo'lsa —
 * joriy tilda. Aks holda — foydalanuvchi yozgani.
 */
export function activityTitle(a: Activity, place: Place | null): string {
  if (!place) return a.title;
  if (a.title === place.name) return placeName(place);
  const meal = /^(Tushlik|Kechki ovqat|Shirinlik): (.+)$/.exec(a.title);
  if (meal && meal[2] === place.name) return `${tr(meal[1])}: ${placeName(place)}`;
  return a.title;
}

/** Rejadagi izoh: o'zgartirilmagan maslahat — joriy tilda */
export function activityNote(a: Activity, place: Place | null): string {
  if (place && a.note === place.tip) return placeTip(place);
  return a.note;
}

/** Sayohat manzili: bazadagi shahar bo'lsa — joriy tilda */
export function destinationName(destination: string): string {
  const c = matchCity(destination);
  return c ? cityName(c) : destination;
}

/** Sayohat nomi: avtomatik qo'yilgan "{shahar} sayohati" bo'lsa — joriy tilda */
export function tripName(t: { name: string; destination: string }): string {
  const c = matchCity(t.destination);
  if (c && t.name === `${c.name} sayohati`) return tr('{city} sayohati', { city: cityName(c) });
  return t.name;
}

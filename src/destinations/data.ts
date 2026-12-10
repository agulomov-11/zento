import { ASIA_CAUCASUS_CITIES } from './cities/asia-caucasus';
import { CORE_CITIES } from './cities/core';
import { EXTENDED_CITIES } from './cities/extended';
import { NEW_CITIES } from './cities/new';
import { PLACE_DESC } from './descriptions';
import { City } from './types';

/*
 * Zento joylar bazasi — barcha shaharlar shu yerdan olinadi.
 * Har bir shahar ma'lumoti `cities/` papkasida (mintaqalar bo'yicha).
 * Narxlar — taxminiy, AQSh dollarida, 1 kishi uchun.
 */
export const CITIES: City[] = [...CORE_CITIES, ...ASIA_CAUCASUS_CITIES, ...EXTENDED_CITIES, ...NEW_CITIES].map((c) => ({
  ...c,
  places: c.places.map((p) => (PLACE_DESC[p.id] ? { ...p, desc: PLACE_DESC[p.id] } : p)),
}));

/** Bosh sahifadagi eng mashhur 9 ta yo'nalish (tartib bilan) */
export const POPULAR = ['istanbul', 'dubai', 'samarqand', 'makka', 'antalya', 'seul', 'parij', 'tbilisi', 'bangkok'];

/** Mashhur yo'nalishlar — shahar obyektlari, `POPULAR` tartibida */
export const POPULAR_CITIES: City[] = POPULAR.map((id) => CITIES.find((c) => c.id === id)).filter((c): c is City => !!c);

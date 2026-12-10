/**
 * Safar bosqichlari — umumiy model: safar bir yoki bir necha shahardan iborat (Istanbul → Antalya,
 * Toshkent → Samarqand → Buxoro, Umra'da Madina → Makka). Har bosqich — bir shahar, bir mehmonxona,
 * bir necha kecha. Bosqichlar ketma-ket: birining oxirgi kuni — keyingisiga o'tish kuni.
 *
 * Moslik: eski (bosqichsiz) safar — butun safar bitta shaharda (manzil bo'yicha topilgan shahar,
 * Trip.hotelArea va Trip.hotelPrice bilan). Ma'lumot o'zgartirilmaydi — faqat shunday o'qiladi.
 */
import { MADINA as MADINA_KEY } from './destinations/prices';
import { City } from './destinations/types';
import { cityName } from './i18n/data';
import { tr } from './i18n';
import { cityById, matchCity } from './planner';
import { Stop, Trip } from './types';
import { daysBetween, tripDays } from './utils';

/** Umra shahri va uning Madina hududi (City.regions indeksi) — umra.ts dagi bilan bir xil */
const UMRA = 'makka';
const MADINA_REGION = 1;

/** Safarning jami kechalari */
export const tripNights = (trip: Pick<Trip, 'startDate' | 'endDate'>) => Math.max(0, daysBetween(trip.startDate, trip.endDate));

/** Bosqich sanalari bilan: start — kelish kuni, end — ketish (keyingisiga o'tish) kuni */
export type StopRange = Stop & { index: number; start: string; end: string };

/**
 * Har bosqichning sanalari. Bosqich oxirgi kuni — keyingisiga o'tish kuni (ikkalasida ham bor).
 * Sanalar o'zgargan bo'lsa (kechalar yig'indisi mos kelmasa) — oxirgi bosqich qolgan kunlarni oladi.
 */
export function stopRanges(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>): StopRange[] {
  const days = tripDays(trip.startDate, trip.endDate);
  if (!trip.stops?.length || !days.length) return [];
  const out: StopRange[] = [];
  let i = 0;
  trip.stops.forEach((s, k) => {
    const last = k === trip.stops!.length - 1;
    const j = last ? days.length - 1 : Math.min(days.length - 1, i + Math.max(1, s.nights));
    out.push({ ...s, index: k, start: days[i], end: days[j] });
    i = j;
  });
  return out.filter((r) => r.start <= r.end);
}

/** Shu kuni qaysi bosqichda (o'tish kunida — keyingisi) */
export function stopOn(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, date: string): StopRange | null {
  const r = stopRanges(trip);
  return [...r].reverse().find((s) => s.start <= date && date <= s.end) ?? null;
}

/**
 * Safarning asosiy (birinchi) shahri: birinchi bosqich, bo'lmasa — manzil matni bo'yicha.
 * Bosqichdagi shahar shu ilova bazasida bo'lmasa (yangi versiyada qo'shilgan) — manzil bo'yicha.
 */
export function tripCity(trip: Pick<Trip, 'destination' | 'stops'>): City | null {
  const first = trip.stops?.[0]?.city;
  return (first ? cityById(first) : null) ?? matchCity(trip.destination);
}

/** Har doim kamida bitta bosqich: bosqichsiz safar — butun safar bitta shaharda */
export function tripStops(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops' | 'hotelArea' | 'hotelPrice'>, city: City | null): Stop[] {
  if (trip.stops?.length) return trip.stops;
  if (!city) return [];
  return [{ city: city.id, nights: tripNights(trip), hotelArea: trip.hotelArea, hotelPrice: trip.hotelPrice }];
}

/** Bosqich shahri (bazada bo'lmasa — asosiy shahar) */
export const stopCity = (s: Pick<Stop, 'city'>, fallback: City | null = null): City | null => cityById(s.city) ?? fallback;

/** Narx jadvali kaliti: Madina — alohida ("madina"), qolganlari — shahar id */
export const stopPriceKey = (s: Pick<Stop, 'city' | 'region'>) => (s.city === UMRA && s.region === MADINA_REGION ? MADINA_KEY : s.city);

/** Bosqich nomi joriy tilda: Madina, Makka yoki shahar nomi */
export function stopTitle(s: Pick<Stop, 'city' | 'region'>, fallback: City | null = null): string {
  if (s.city === UMRA) return s.region === MADINA_REGION ? tr('Madina') : tr('Makka');
  const c = stopCity(s, fallback);
  return c ? cityName(c) : s.city;
}

/** Safarda bir nechta har xil shahar bormi (Umra'dagi Madina/Makka — bitta shahar) */
export const isMultiCity = (trip: Pick<Trip, 'stops'>) => new Set(trip.stops?.map((s) => s.city)).size > 1;

/** Safar shaharlari, tartib bilan, takrorlanmasdan */
export function tripCities(trip: Pick<Trip, 'destination' | 'stops'>): City[] {
  const main = tripCity(trip);
  const out: City[] = [];
  for (const s of trip.stops?.length ? trip.stops : []) {
    const c = stopCity(s);
    if (c && !out.includes(c)) out.push(c);
  }
  if (!out.length && main) out.push(main);
  return out;
}

/** Yo'nalish: "Istanbul → Antalya", Umra'da "Madina → Makka"; ketma-ket bir xil bosqichlar birlashadi */
export function routeLabel(trip: Pick<Trip, 'destination' | 'stops'>): string {
  const main = tripCity(trip);
  if (!trip.stops?.length) return main ? cityName(main) : trip.destination;
  const names = trip.stops.map((s) => stopTitle(s, main)).filter((n, i, a) => i === 0 || n !== a[i - 1]);
  return names.join(' → ');
}

/**
 * Bosqichlarni yangi kechalar soniga moslaydi (safar sanalari o'zgarganda): nisbat saqlanadi,
 * har bosqichga kamida bitta kecha; kecha yetmasa — oxirgi bosqichlar tushib qoladi.
 * Kechasiz (bir kunlik) safarga bosqich kerak emas — undefined.
 */
export function fitStops(stops: Stop[] | undefined, nights: number): Stop[] | undefined {
  if (!stops?.length) return undefined;
  if (nights <= 0) return undefined;
  const kept = stops.slice(0, Math.min(stops.length, nights));
  const old = kept.reduce((n, s) => n + Math.max(0, s.nights), 0);
  if (old === nights && kept.every((s) => s.nights >= 1)) return kept;
  const out = kept.map((s) => ({ ...s, nights: Math.max(1, Math.round(old > 0 ? (s.nights * nights) / old : nights / kept.length)) }));
  // Yaxlitlashdan qolgan farq: ortig'i eng ko'p kechali bosqichlardan olinadi, kami oxirgisiga qo'shiladi
  let diff = nights - out.reduce((n, s) => n + s.nights, 0);
  while (diff < 0) {
    const big = out.reduce((b, s, i) => (s.nights > out[b].nights ? i : b), 0);
    out[big] = { ...out[big], nights: out[big].nights - 1 };
    diff++;
  }
  if (diff > 0) out[out.length - 1] = { ...out[out.length - 1], nights: out[out.length - 1].nights + diff };
  return out;
}

/**
 * Safar formasidagi yo'nalish: kechalar jami safar kechalariga teng bo'ladi. Oxirgi bosqich qolganini oladi;
 * qolgani yetmasa — oldingilaridan oxiridan boshlab bittadan olinadi (har biriga kamida 1 kecha).
 * Kecha bosqichlardan kam bo'lsa — null (formada xato).
 */
export function balanceStops(stops: Stop[], nights: number): Stop[] | null {
  if (stops.length < 2) return stops;
  if (nights < stops.length) return null;
  const out = stops.map((s) => ({ ...s, nights: Math.max(1, Math.round(s.nights) || 1) }));
  const last = out.length - 1;
  let rest = nights - out.slice(0, last).reduce((n, s) => n + s.nights, 0);
  for (let i = last - 1; rest < 1 && i >= 0; i--) {
    const take = Math.min(out[i].nights - 1, 1 - rest);
    out[i] = { ...out[i], nights: out[i].nights - take };
    rest += take;
  }
  out[last] = { ...out[last], nights: rest };
  return out;
}

/** Yangi shahar qo'shiladi, kechalar teng bo'linadi (ortig'i — oldingilariga) */
export function addStop(stops: Stop[], city: string, nights: number): Stop[] {
  const list = [...stops, { city, nights: 1 }];
  const each = Math.floor(nights / list.length);
  const extra = nights - each * list.length;
  return list.map((s, i) => ({ ...s, nights: Math.max(1, each + (i < extra ? 1 : 0)) }));
}

/** Bosqich bir pog'ona yuqoriga/pastga; yo'l turi (transfer) endi boshqa yo'lga tegishli — tozalanadi */
export function moveStop(stops: Stop[], i: number, dir: -1 | 1): Stop[] {
  const j = i + dir;
  if (j < 0 || j >= stops.length) return stops;
  const out = stops.map(({ transfer: _t, ...s }) => s as Stop);
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Bosqich olib tashlanadi; uning kechalari keyingisiga (oxirgisi bo'lsa — oldingisiga) qo'shiladi */
export function removeStop(stops: Stop[], i: number): Stop[] {
  const out = stops.filter((_, k) => k !== i).map((s) => ({ ...s }));
  if (!out.length) return out;
  const to = Math.min(i, out.length - 1);
  out[to].nights += stops[i].nights;
  if (to === i) delete out[to].transfer;
  return out;
}

/** Kun shahri: "Buxoro", o'tish kunida — "Samarqand → Buxoro" (bitta shaharli safarda — null) */
export function dayCityLabel(
  trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>,
  date: string,
  fallback: City | null = null,
): string | null {
  if (!isMultiCity(trip)) return null;
  const here = stopRanges(trip).filter((r) => r.start <= date && date <= r.end);
  const titles = here.map((r) => stopTitle(r, fallback)).filter((t, i, a) => a.indexOf(t) === i);
  return titles.length ? titles.join(' → ') : null;
}

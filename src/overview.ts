import { tk, tr } from './i18n';
import { countryName } from './i18n/data';
import { cityPrices, countryFees, MADINA, TransferMode } from './destinations/prices';
import { City } from './destinations/types';
import { searchLink } from './flights';
import { legLink, tripFlight } from './tripFlights';
import { bookingLink } from './links';
import { HotelStay, hotelStays, roomsOf, travelersOf, tripFees } from './tripCost';
import { Trip } from './types';
import { formatMin } from './route';
import { stopTitle } from './stops';
import { MODE_LABEL, transferLink, tripTransfers } from './transfers';
import { isUmraCity, UMRA_DOCS } from './umra';
import { formatDate, formatRange, tripDays } from './utils';

/** Safardan oldin tayyorlanadigan hujjat yoki ish (belgilanadi) */
export type DocItem = { id: string; title: string; detail: string; url?: string };

/** Bron qilinadigan narsa: aviabilet, mehmonxona, poyezd — havola va taxminiy narx bilan */
export type BookingItem = {
  id: string;
  kind: 'flight' | 'hotel' | TransferMode;
  title: string;
  detail: string;
  url: string;
  /** Hammaga, dollarda */
  usd: number;
};

/** Belgilangan hujjat va bronlar Trip.checked da shu kalitlar bilan saqlanadi */
export const docKey = (id: string) => `doc:${id}`;
export const bookingKey = (id: string) => `book:${id}`;

/** Bir xil safarlar uchun umumiy hujjatlar (Umra'dan tashqari) */
const PASSPORT: DocItem = { id: 'passport', title: tk('Pasport'), detail: tk('Safar tugagandan keyin ham kamida 6 oy amal qilsin.') };
const COPIES: DocItem = {
  id: 'copies',
  title: tk('Chipta va bron nusxalari'),
  detail: tk("Telefonda (internetsiz ochiladigan) va qog'ozda."),
};

/**
 * Safar uchun hujjatlar: pasport, viza (narxi bilan), sug'urta (necha kunga), chipta va bron nusxalari.
 * Umra safari — o'zining ro'yxati (portal, Nusuk vizasi, emlash, Ravza).
 */
export function tripDocs(trip: Trip, city: City | null): DocItem[] {
  if (!city) return [COPIES];
  if (isUmraCity(city)) return [...UMRA_DOCS, COPIES];
  // Har davlatga o'z vizasi (ko'p shaharli safarda bir nechta davlat bo'lishi mumkin); O'zbekiston ichida — kerak emas
  const stays = hotelStays(trip, city);
  const abroad = tripFees(stays).countries.filter((c) => c !== 'uz');
  if (!abroad.length) return [COPIES];
  const people = travelersOf(trip);
  const days = Math.max(1, tripDays(trip.startDate, trip.endDate).length);
  const items: DocItem[] = [PASSPORT];
  abroad.forEach((country, i) => {
    const fees = countryFees(country);
    const where = stays.find((s) => cityPrices(s.key).country === country)?.city ?? city;
    // Birinchi davlat vizasi — eski "visa" kaliti bilan (belgilangani saqlanib qolsin)
    const id = i === 0 ? 'visa' : `visa-${country}`;
    const suffix = abroad.length > 1 ? ` · ${countryName(where)}` : '';
    items.push(
      fees.visa > 0
        ? {
            id,
            title: tr('Viza') + suffix,
            detail: tr('{note} · ~${usd} kishi boshiga', { note: tr(fees.note), usd: fees.visa }),
          }
        : { id, title: tr('Viza kerak emas') + suffix, detail: fees.note ? tr(fees.note) : '' },
    );
  });
  if (abroad.some((c) => countryFees(c).insurance))
    items.push({
      id: 'insurance',
      title: tk("Tibbiy sug'urta"),
      detail: tr('{days} kunga, {people} kishi', { days, people }),
    });
  items.push(COPIES);
  return items;
}

/** Mehmonxona joyi nomi joriy tilda: Madina, Makka yoki bosqich shahri */
export const stayTitle = (s: HotelStay) => stopTitle({ city: s.cityId, region: s.key === MADINA ? 1 : 0 }, s.city);

/** Hamma bronlar bir joyda: aviabilet (borish-qaytish), har mehmonxona, shaharlararo poyezd */
export function tripBookings(trip: Trip, city: City | null, from: string): BookingItem[] {
  if (!city) return [];
  const people = travelersOf(trip);
  const rooms = roomsOf(trip);
  const out: BookingItem[] = [];
  const fl = tripFlight(trip, city, from);
  // Qaytish bileti (open-jaw) — oxirida, oxirgi mehmonxonadan keyin
  const back: BookingItem[] = [];
  if (fl && !fl.openJaw) {
    out.push({
      id: 'flight',
      kind: 'flight',
      title: tr('Aviabilet'),
      detail: tr('{from} → {to} · {dates} · {n} kishi', {
        from: fl.out.fromName,
        to: fl.out.toName,
        dates: formatRange(trip.startDate, trip.endDate),
        n: people,
      }),
      url: trip.flightLink ?? searchLink(from, fl.out.to, trip.startDate, trip.endDate, people),
      usd: (trip.flightPrice ?? fl.usd) * people,
    });
  } else if (fl) {
    // Open-jaw: ikki bir tomonlama bilet; kiritilgan narx bo'lsa — taxminiy ulush bo'yicha bo'linadi
    const share = fl.usd ? fl.out.usd / fl.usd : 0.5;
    const total = trip.flightPrice ?? fl.usd;
    const legs = [
      { id: 'flight', leg: fl.out, usd: Math.round(total * share) },
      { id: 'flight-back', leg: fl.back, usd: total - Math.round(total * share) },
    ];
    // Uydagi shahardan boshlansa (yoki unda tugasa) — o'sha tomonga bilet kerak emas
    for (const { id, leg, usd } of legs.filter((l) => l.leg.from !== l.leg.to)) {
      (id === 'flight' ? out : back).push({
        id,
        kind: 'flight',
        title: tr('Aviabilet · bir tomonga'),
        detail: tr('{from} → {to} · {dates} · {n} kishi', { from: leg.fromName, to: leg.toName, dates: formatDate(leg.date), n: people }),
        url: legLink(leg, people),
        usd: usd * people,
      });
    }
  }
  const stays = hotelStays(trip, city).filter((s) => s.nights > 0);
  stays.forEach((s, i) => {
    out.push({
      id: `hotel-${i}`,
      kind: 'hotel',
      title: tr('Mehmonxona · {place}', { place: stayTitle(s) }),
      detail: tr('{dates} · {n} kecha · {r} xona', { dates: formatRange(s.checkin, s.checkout), n: s.nights, r: rooms }),
      url: bookingLink({ stay: s, city, adults: people, rooms, style: trip.style ?? 2 }),
      usd: s.night * s.nights * rooms,
    });
  });
  // Shaharlararo yo'l: mehmonxonalar orasiga, o'sha kuni (kalit — "train-0" kabi: tur va qaysi o'tish)
  for (const t of tripTransfers(trip, city)) {
    const o = t.chosen;
    const item: BookingItem = {
      id: `${o.mode}-${t.to - 1}`,
      kind: o.mode,
      title: tr('{mode} · {from} → {to}', { mode: tr(MODE_LABEL[o.mode]), from: t.fromTitle, to: t.toTitle }),
      detail: [formatDate(t.date), o.name ? tr(o.name) : '', `~${formatMin(o.min)}`, tr('{n} kishi', { n: people })]
        .filter(Boolean)
        .join(' · '),
      url: transferLink(t, trip, people),
      usd: o.usd * people,
    };
    const at = out.findIndex((b) => b.id === `hotel-${t.to}`);
    out.splice(at < 0 ? out.length : at, 0, item);
  }
  return [...out, ...back];
}

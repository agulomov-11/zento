/**
 * Bron va chipta saytlariga havolalar. Zento hech narsa sotmaydi — foydalanuvchini
 * shahar va sanalar oldindan to'ldirilgan qidiruv sahifasiga yo'naltiradi.
 * Keyinchalik hamkorlik (affiliate) havolalariga shu yerda almashtiriladi.
 */
import { City } from './destinations/types';

export type Departure = { code: string; name: string };

/** O'zbekistondagi aeroportlar */
export const DEPARTURES: Departure[] = [
  { code: 'TAS', name: 'Toshkent' },
  { code: 'SKD', name: 'Samarqand' },
  { code: 'BHK', name: 'Buxoro' },
  { code: 'UGC', name: 'Urganch' },
  { code: 'NCU', name: 'Nukus' },
  { code: 'NVI', name: 'Navoiy' },
  { code: 'KSQ', name: 'Qarshi' },
  { code: 'TMJ', name: 'Termiz' },
  { code: 'FEG', name: "Farg'ona" },
  { code: 'NMA', name: 'Namangan' },
  { code: 'AZN', name: 'Andijon' },
];

export const departureName = (code: string) => DEPARTURES.find((d) => d.code === code)?.name ?? code;

export type LinkItem = {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  icon: 'home' | 'send' | 'globe' | 'navigation' | 'tag';
};

const enc = encodeURIComponent;
/** 2026-12-10 → "1012" (Aviasales) */
const ddmm = (iso: string) => iso.slice(8, 10) + iso.slice(5, 7);
/** 2026-12-10 → "261210" (Skyscanner) */
const yymmdd = (iso: string) => iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10);

export type TripQuery = { destination: string; city: City | null; checkin: string; checkout: string; adults?: number };

export function hotelLinks(q: TripQuery): LinkItem[] {
  const place = q.city ? `${q.city.name}, ${q.city.country}` : q.destination;
  const where = q.city ? searchName(q.city) : q.destination;
  const adults = q.adults ?? 2;
  return [
    {
      id: 'booking',
      title: 'Booking.com',
      subtitle: `${place} · mehmonxona va apartamentlar`,
      icon: 'home',
      url: `https://www.booking.com/searchresults.html?ss=${enc(where)}&checkin=${q.checkin}&checkout=${q.checkout}&group_adults=${adults}&no_rooms=1`,
    },
    {
      id: 'airbnb',
      title: 'Airbnb',
      subtitle: `${place} · uy va xonadonlar`,
      icon: 'home',
      url: `https://www.airbnb.com/s/${enc(where)}/homes?checkin=${q.checkin}&checkout=${q.checkout}&adults=${adults}`,
    },
  ];
}

export function flightLinks(q: TripQuery, from: string): LinkItem[] {
  const to = q.city?.iata;
  const fromName = departureName(from);
  const toName = q.city?.name ?? q.destination;
  const items: LinkItem[] = [];
  if (to && to !== from) {
    items.push(
      {
        id: 'aviasales',
        title: 'Aviasales',
        subtitle: `${fromName} → ${toName} · borish-qaytish`,
        icon: 'send',
        url: `https://www.aviasales.ru/search/${from}${ddmm(q.checkin)}${to}${ddmm(q.checkout)}1`,
      },
      {
        id: 'skyscanner',
        title: 'Skyscanner',
        subtitle: `${fromName} → ${toName} · narxlarni solishtirish`,
        icon: 'send',
        url: `https://www.skyscanner.net/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${yymmdd(q.checkin)}/${yymmdd(q.checkout)}/`,
      },
    );
  }
  items.push(
    {
      id: 'gflights',
      title: 'Google Flights',
      subtitle: `${fromName} → ${toName}`,
      icon: 'send',
      url: `https://www.google.com/travel/flights?q=${enc(`Flights from ${from} to ${to ?? toName} on ${q.checkin} through ${q.checkout}`)}`,
    },
    {
      id: 'uzairways',
      title: 'Uzbekistan Airways',
      subtitle: 'Milliy aviakompaniya rasmiy sayti',
      icon: 'globe',
      url: 'https://www.uzairways.com',
    },
  );
  return items;
}

/** Poyezd: O'zbekiston ichida va Makka–Madina tezyurar poyezdi */
export function trainLinks(q: TripQuery): LinkItem[] {
  if (q.city?.id === 'makka') {
    return [
      {
        id: 'haramain',
        title: 'Haramayn tezyurar poyezdi',
        subtitle: 'Makka ↔ Madina, ~2,5 soat — chiptani oldindan oling',
        icon: 'navigation',
        url: 'https://sar.hhr.sa',
      },
    ];
  }
  if (q.city?.country !== "O'zbekiston") return [];
  return [
    {
      id: 'railway',
      title: "O'zbekiston temir yo'llari",
      subtitle: `${q.city.name}ga poyezd chiptalari (Afrosiyob, Sharq)`,
      icon: 'navigation',
      url: 'https://eticket.railway.uz',
    },
  ];
}

/** Bron saytlari va xarita qidiruvi uchun inglizcha nom */
export function searchName(c: City): string {
  const EN: Record<string, string> = {
    istanbul: 'Istanbul',
    antalya: 'Antalya',
    dubai: 'Dubai',
    samarqand: 'Samarkand',
    buxoro: 'Bukhara',
    xiva: 'Khiva',
    parij: 'Paris',
    rim: 'Rome',
    london: 'London',
    xelsinki: 'Helsinki',
    seul: 'Seoul',
    tbilisi: 'Tbilisi',
    boku: 'Baku',
    kualalumpur: 'Kuala Lumpur',
    bangkok: 'Bangkok',
    sharm: 'Sharm El Sheikh',
    makka: 'Mecca',
    moskva: 'Moscow',
    olmaota: 'Almaty',
    barselona: 'Barcelona',
  };
  return EN[c.id] ?? c.name;
}

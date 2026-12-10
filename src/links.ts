/**
 * Bron va chipta saytlariga havolalar. Zento hech narsa sotmaydi — foydalanuvchini
 * shahar va sanalar oldindan to'ldirilgan qidiruv sahifasiga yo'naltiradi.
 * Keyinchalik hamkorlik (affiliate) havolalariga shu yerda almashtiriladi.
 */
import { hotelArea, MADINA } from './destinations/prices';
import { City } from './destinations/types';
import type { HotelStay } from './tripCost';
import { tr } from './i18n';
import { cityName, countryName } from './i18n/data';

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

export const departureName = (code: string) => {
  const d = DEPARTURES.find((x) => x.code === code);
  return d ? tr(d.name) : code;
};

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
  const place = q.city ? `${cityName(q.city)}, ${countryName(q.city)}` : q.destination;
  const where = q.city ? searchName(q.city) : q.destination;
  const adults = q.adults ?? 2;
  return [
    {
      id: 'booking',
      title: 'Booking.com',
      subtitle: tr('{place} · mehmonxona va apartamentlar', { place }),
      icon: 'home',
      url: `https://www.booking.com/searchresults.html?ss=${enc(where)}&checkin=${q.checkin}&checkout=${q.checkout}&group_adults=${adults}&no_rooms=1`,
    },
    {
      id: 'airbnb',
      title: 'Airbnb',
      subtitle: tr('{place} · uy va xonadonlar', { place }),
      icon: 'home',
      url: `https://www.airbnb.com/s/${enc(where)}/homes?checkin=${q.checkin}&checkout=${q.checkout}&adults=${adults}`,
    },
  ];
}

export type StayQuery = { stay: HotelStay; city: City; adults: number; rooms: number; style?: 1 | 2 | 3 };

/** Booking'da qidiriladigan joy: "Sultanahmet, Istanbul"; hudud nomi yo'q bo'lsa — shahar */
export function stayPlace(stay: HotelStay, city: City): string {
  const town = stay.key === MADINA ? 'Medina' : searchName(stay.city ?? city);
  const search = hotelArea(stay.cityId, stay.area)?.search;
  return search ? `${search}, ${town}` : town;
}

/**
 * Booking.com qidiruvi: joy (hudud bilan), sanalar, kishilar va xonalar; uslubga qarab yulduzlar
 * (o'rtacha — 3–4★, hashamatli — 5★) yoki tejamkorda arzonidan boshlab.
 */
export function bookingLink({ stay, city, adults, rooms, style = 2 }: StayQuery): string {
  const filter = style === 1 ? '&order=price' : `&nflt=${enc(style === 3 ? 'class=5' : 'class=3;class=4')}`;
  return (
    `https://www.booking.com/searchresults.html?ss=${enc(stayPlace(stay, city))}` +
    `&checkin=${stay.checkin}&checkout=${stay.checkout}&group_adults=${adults}&no_rooms=${rooms}&group_children=0${filter}`
  );
}

export function airbnbLink({ stay, city, adults }: StayQuery): string {
  return `https://www.airbnb.com/s/${enc(stayPlace(stay, city))}/homes?checkin=${stay.checkin}&checkout=${stay.checkout}&adults=${adults}`;
}

export function flightLinks(q: TripQuery, from: string): LinkItem[] {
  const to = q.city?.iata;
  const fromName = departureName(from);
  const toName = q.city ? cityName(q.city) : q.destination;
  const items: LinkItem[] = [];
  if (to && to !== from) {
    items.push(
      {
        id: 'aviasales',
        title: 'Aviasales',
        subtitle: tr('{from} → {to} · borish-qaytish', { from: fromName, to: toName }),
        icon: 'send',
        url: `https://www.aviasales.ru/search/${from}${ddmm(q.checkin)}${to}${ddmm(q.checkout)}1`,
      },
      {
        id: 'skyscanner',
        title: 'Skyscanner',
        subtitle: tr('{from} → {to} · narxlarni solishtirish', { from: fromName, to: toName }),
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
      subtitle: tr('Milliy aviakompaniya rasmiy sayti'),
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
        title: tr('Haramayn tezyurar poyezdi'),
        subtitle: tr('Makka ↔ Madina, ~2,5 soat — chiptani oldindan oling'),
        icon: 'navigation',
        url: 'https://sar.hhr.sa',
      },
    ];
  }
  if (q.city?.country !== "O'zbekiston") return [];
  return [
    {
      id: 'railway',
      title: tr("O'zbekiston temir yo'llari"),
      subtitle: tr('{city}ga poyezd chiptalari (Afrosiyob, Sharq)', { city: cityName(q.city) }),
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
    toshkent: 'Tashkent',
    kapadokiya: 'Cappadocia',
    trabzon: 'Trabzon',
    abudabi: 'Abu Dhabi',
    doha: 'Doha',
    qohira: 'Cairo',
    hurgada: 'Hurghada',
    qozon: 'Kazan',
    sanktpeterburg: 'Saint Petersburg',
    bishkek: 'Bishkek',
    issiqkol: 'Cholpon-Ata',
    bali: 'Bali',
    phuket: 'Phuket',
    shahrisabz: 'Shakhrisabz',
    termiz: 'Termez',
    fargona: 'Fergana',
    nukus: 'Nukus',
    singapur: 'Singapore',
    tokio: 'Tokyo',
    maldiv: 'Maldives',
    maskat: 'Muscat',
    nyachang: 'Nha Trang',
    jidda: 'Jeddah',
    batumi: 'Batumi',
    turkiston: 'Turkistan',
    shorja: 'Sharjah',
    alanya: 'Alanya',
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

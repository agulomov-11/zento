/**
 * Davlat ma'lumotlari (O'zbekiston fuqarosi uchun): viza, hujjatlar, valyuta, SIM, favqulodda raqamlar, rozetka.
 * Viza narxi va izohi — data/prices.json (countries); bu yerda o'zgarmaydigan ma'lumotlar.
 */
import { City } from './destinations/types';
import { cityPrices, countryFees } from './destinations/prices';
import { hotelStays } from './tripCost';
import { Trip } from './types';
import { isUmraCity } from './umra';

export type Emergency = { label: 'Umumiy' | 'Politsiya' | 'Tez yordam' | "Yong'in" | 'Turist politsiyasi'; num: string };

export type CountryInfo = {
  /** Valyuta kodi va qisqa maslahat */
  currency: string;
  money: string;
  /** Mahalliy operatorlar */
  sim: string;
  emergency: Emergency[];
  /** Rozetka turlari */
  plug: string;
  /** Muhim maslahatlar */
  tips: string[];
};

const EU_112: Emergency[] = [{ label: 'Umumiy', num: '112' }];
const CF = 'C/F (Yevropa vilkasi, 220 V) — adapter kerak emas';
const G = 'G (Britaniya, uch tishli) — adapter oling';

export const COUNTRY_INFO: Record<string, CountryInfo> = {
  uz: {
    currency: 'UZS',
    money: "Humo va UzCard hamma joyda ishlaydi; bozorda naqd so'm qulay.",
    sim: 'Ucell, Beeline, Mobiuz, Uzmobile',
    emergency: [
      { label: 'Politsiya', num: '102' },
      { label: 'Tez yordam', num: '103' },
      { label: "Yong'in", num: '101' },
    ],
    plug: CF,
    tips: [],
  },
  tr: {
    currency: 'TRY',
    money: 'Visa/Mastercard keng ishlaydi; naqd lirani shahardagi almashtirish shoxobchalarida oling — aeroportda kurs yomon.',
    sim: 'Turkcell, Vodafone, Türk Telekom (pasport bilan, aeroportda yoki do‘konda)',
    emergency: EU_112,
    plug: CF,
    tips: ['Istanbulkart — metro, tramvay, paromlar uchun bitta karta.'],
  },
  ae: {
    currency: 'AED',
    money: 'Karta deyarli hamma joyda; ozroq naqd dirham taksi va bozorlar uchun.',
    sim: 'du, e& (Etisalat) — aeroportda turist SIM',
    emergency: [
      { label: 'Politsiya', num: '999' },
      { label: 'Tez yordam', num: '998' },
      { label: "Yong'in", num: '997' },
    ],
    plug: G,
    tips: ['Metro va avtobus uchun Nol karta.', 'Masjidlarga yopiq kiyimda kiriladi; ommaviy joylarda odob qoidalariga rioya qiling.'],
  },
  schengen: {
    currency: 'EUR',
    money: 'Karta hamma joyda; kontaktsiz to‘lov keng tarqalgan.',
    sim: 'Orange, Vodafone, TIM, Elisa — yoki eSIM; Yevropa Ittifoqi ichida rouming bepul',
    emergency: EU_112,
    plug: CF,
    tips: ['Shengen vizasi bilan sug‘urta (kamida 30 000 €) majburiy.', "Gavjum joylarda cho'ntak o'g'rilaridan ehtiyot bo'ling."],
  },
  gb: {
    currency: 'GBP',
    money: 'Karta va telefon orqali to‘lov hamma joyda; naqd deyarli kerak emas.',
    sim: 'EE, Vodafone, O2, Three — yoki eSIM',
    emergency: [{ label: 'Umumiy', num: '999' }],
    plug: G,
    tips: ['Metro (Tube) — kontaktsiz karta bilan kirib chiqing, kunlik chegara bor.', 'Mashinalar chap tomonda yuradi.'],
  },
  kr: {
    currency: 'KRW',
    money: 'Karta keng ishlaydi; T-money kartasini do‘konda to‘ldiring.',
    sim: 'SK Telecom, KT, LG U+ — aeroportda turist SIM yoki eSIM',
    emergency: [
      { label: 'Politsiya', num: '112' },
      { label: 'Tez yordam', num: '119' },
      { label: 'Turist politsiyasi', num: '1330' },
    ],
    plug: CF,
    tips: ["Google Xarita yaxshi ishlamaydi — Naver Map yoki KakaoMap o'rnating."],
  },
  ge: {
    currency: 'GEL',
    money: 'Karta keng ishlaydi; naqd lari bozor va marshrutkalar uchun.',
    sim: 'Magti, Silknet, Cellfie',
    emergency: EU_112,
    plug: CF,
    tips: [],
  },
  az: {
    currency: 'AZN',
    money: 'Karta shaharda ishlaydi; naqd manat ham oling.',
    sim: 'Azercell, Bakcell, Nar',
    emergency: [
      { label: 'Umumiy', num: '112' },
      { label: 'Politsiya', num: '102' },
      { label: 'Tez yordam', num: '103' },
    ],
    plug: CF,
    tips: ['Metro uchun BakıKart.'],
  },
  my: {
    currency: 'MYR',
    money: 'Karta va QR to‘lov keng; naqd ringgit ozroq.',
    sim: 'Maxis (Hotlink), CelcomDigi, U Mobile — aeroportda',
    emergency: [{ label: 'Umumiy', num: '999' }],
    plug: G,
    tips: ['Taksi o‘rniga Grab ilovasi qulay va arzon.'],
  },
  th: {
    currency: 'THB',
    money: "Naqd bat ko'p kerak bo'ladi; xorijiy kartadan bankomat har safar ~220 bat oladi.",
    sim: 'AIS, TrueMove H — aeroportda turist SIM',
    emergency: [
      { label: 'Politsiya', num: '191' },
      { label: 'Tez yordam', num: '1669' },
      { label: 'Turist politsiyasi', num: '1155' },
    ],
    plug: 'A/B/C/O (aralash) — universal adapter oling',
    tips: ['Ibodatxonalarga yelka va tizza yopiq kiyimda kiriladi.', 'Taksi o‘rniga Grab yoki Bolt.'],
  },
  eg: {
    currency: 'EGP',
    money: 'Naqd funt kerak; mayda pulni choychaqa uchun saqlang. Dollar ham olinadi.',
    sim: 'Vodafone, Orange, e& (Etisalat), WE — aeroportda',
    emergency: [
      { label: 'Politsiya', num: '122' },
      { label: 'Tez yordam', num: '123' },
      { label: 'Turist politsiyasi', num: '126' },
    ],
    plug: CF,
    tips: ['Viza aeroportda to‘lanadi (naqd dollar tayyorlang).', 'Narxni oldindan kelishib oling (taksi, ekskursiya).'],
  },
  sa: {
    currency: 'SAR',
    money: 'Karta va telefon orqali to‘lov keng; ozroq naqd riyol.',
    sim: 'STC, Mobily, Zain — aeroportda pasport bilan',
    emergency: [
      { label: 'Umumiy', num: '911' },
      { label: 'Politsiya', num: '999' },
      { label: 'Tez yordam', num: '997' },
    ],
    plug: 'G (Britaniya) va A/B — universal adapter oling',
    tips: ['Nusuk ilovasini o‘rnating: Ravza va Umra ruxsatlari shu yerda.'],
  },
  ru: {
    currency: 'RUB',
    money: 'Xorijiy Visa/Mastercard ishlamaydi — naqd rubl yoki MIR karta oling.',
    sim: 'MTS, Beeline, MegaFon, T2 — pasport bilan',
    emergency: [
      { label: 'Umumiy', num: '112' },
      { label: 'Politsiya', num: '102' },
      { label: 'Tez yordam', num: '103' },
    ],
    plug: CF,
    tips: ["Migratsiya kartasini yo'qotmang; 15 kundan ortiq qolsangiz — ro'yxatdan o'tish (mehmonxona qiladi)."],
  },
  qa: {
    currency: 'QAR',
    money: 'Karta deyarli hamma joyda; ozroq naqd riyol bozor va taksi uchun.',
    sim: 'Ooredoo, Vodafone — aeroportda turist SIM',
    emergency: [{ label: 'Umumiy', num: '999' }],
    plug: G,
    tips: ['Doha metrosi toza va arzon — Travel Card oling.', 'Ommaviy joylarda yelka va tizza yopiq kiyim tavsiya etiladi.'],
  },
  kg: {
    currency: 'KGS',
    money: "Karta shaharda ishlaydi; Issiqko'l va tog'larda naqd som kerak.",
    sim: 'Beeline, MegaCom, O!',
    emergency: [
      { label: 'Umumiy', num: '112' },
      { label: 'Politsiya', num: '102' },
      { label: 'Tez yordam', num: '103' },
    ],
    plug: CF,
    tips: ["Issiqko'l mavsumi — iyun–sentabr; tog'da kechalari salqin."],
  },
  id: {
    currency: 'IDR',
    money: "Naqd rupiya ko'p kerak (varung va bozorlar); rasmiy almashtirish shoxobchalaridan foydalaning.",
    sim: 'Telkomsel, XL, Indosat — aeroportda (pasport bilan)',
    emergency: [
      { label: 'Umumiy', num: '112' },
      { label: 'Politsiya', num: '110' },
      { label: 'Tez yordam', num: '118' },
    ],
    plug: CF,
    tips: [
      "Balida turist yig'imi (~10 $) — Love Bali saytida to'lanadi.",
      "Taksi o'rniga Grab yoki Gojek; ibodatxonalarga sarong bilan kiriladi.",
    ],
  },
  sg: {
    currency: 'SGD',
    money: 'Karta hamma joyda; hawker markazlarida naqd yoki QR.',
    sim: 'Singtel, StarHub, M1 — aeroportda turist SIM',
    emergency: [
      { label: 'Politsiya', num: '999' },
      { label: 'Tez yordam', num: '995' },
    ],
    plug: G,
    tips: ["Saqich olib kirish va ko'chaga axlat tashlash — katta jarima.", 'Halol taomni MUIS halol belgisidan toping.'],
  },
  jp: {
    currency: 'JPY',
    money: "Naqd iyena ko'p joyda hali kerak; 7-Eleven bankomatlari xorijiy kartani qabul qiladi.",
    sim: 'Aeroportda turist SIM yoki eSIM',
    emergency: [
      { label: 'Politsiya', num: '110' },
      { label: 'Tez yordam', num: '119' },
      { label: "Yong'in", num: '119' },
    ],
    plug: 'A (ikki yassi tish, 100 V) — adapter oling',
    tips: [
      'Halol restoranlarni Halal Gourmet Japan ilovasidan toping; katta bekatlarda namozxona bor.',
      'Choy puli berilmaydi; transportda telefonda gaplashilmaydi.',
    ],
  },
  mv: {
    currency: 'MVR',
    money: 'Dollar va karta keng qabul qilinadi; mahalliy orollarda ozroq naqd rufiya.',
    sim: 'Dhiraagu, Ooredoo — aeroportda',
    emergency: [
      { label: 'Politsiya', num: '119' },
      { label: 'Tez yordam', num: '102' },
      { label: "Yong'in", num: '118' },
    ],
    plug: 'G va D — universal adapter oling',
    tips: [
      'Musulmon davlat: mahalliy orollarda yopiq kiyim, spirtli ichimlik faqat kurort orollarida.',
      "Uchishdan 96 soat oldin IMUGA onlayn deklaratsiyasini to'ldiring.",
    ],
  },
  om: {
    currency: 'OMR',
    money: 'Karta keng qabul qilinadi; bozorlar uchun ozroq naqd rial.',
    sim: 'Omantel, Ooredoo — aeroportda',
    emergency: [{ label: 'Umumiy', num: '9999' }],
    plug: G,
    tips: ["Juma kuni ko'p do'konlar tushgacha yopiq.", 'Ommaviy joylarda yelka va tizza yopiq kiyim.'],
  },
  vn: {
    currency: 'VND',
    money: "Naqd dong keng ishlatiladi; Grab va katta do'konlarda karta.",
    sim: 'Viettel, Vinaphone, Mobifone — aeroportda',
    emergency: [
      { label: 'Politsiya', num: '113' },
      { label: 'Tez yordam', num: '115' },
      { label: "Yong'in", num: '114' },
    ],
    plug: 'A/C (aralash, 220 V) — universal adapter oling',
    tips: ['Halol taom kam — hind va malay restoranlarini oldindan belgilang.', 'Grab yoki ishonchli taksi kompaniyalaridan foydalaning.'],
  },
  kz: {
    currency: 'KZT',
    money: 'Karta keng ishlaydi (Kaspi QR); naqd tenge ham oling.',
    sim: 'Beeline, Kcell, Tele2/Altel',
    emergency: [
      { label: 'Umumiy', num: '112' },
      { label: 'Politsiya', num: '102' },
      { label: 'Tez yordam', num: '103' },
    ],
    plug: CF,
    tips: [],
  },
};

/** Safardagi xorijiy davlatlar (tartib bilan) va ularning ma'lumotlari */
export function tripCountries(trip: Trip, city: City | null): { code: string; city: City; info: CountryInfo; visa: string }[] {
  if (!city) return [];
  const seen = new Set<string>();
  return hotelStays(trip, city).flatMap((s) => {
    const code = isUmraCity(s.city) ? 'sa' : cityPrices(s.key).country;
    const info = COUNTRY_INFO[code];
    if (code === 'uz' || seen.has(code) || !info) return [];
    seen.add(code);
    return [{ code, city: s.city, info, visa: countryFees(code).note }];
  });
}

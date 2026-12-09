/**
 * Umra safari: Makka va Madina bitta safarda, har birida o'z mehmonxonasi.
 * Bu yerda — bosqichlar (qaysi shahardan boshlab, necha kecha), Umra tartibi, hujjatlar va ogohlantirishlar.
 */
import { City } from './destinations/types';
import { tk } from './i18n';
import { Stop, Trip } from './types';
import { daysBetween, tripDays } from './utils';

/** Zento bazasidagi Umra shahri: "Makka va Madina" */
export const UMRA_CITY = 'makka';
/** City.regions indekslari */
export const MAKKA = 0;
export const MADINA = 1;

export type UmraStart = 'madina' | 'makka';

/** Umra amallari ichida bajariladigan joylar: bosqichli Umra rejasida alohida taklif qilinmaydi */
export const UMRA_COVERED = ['mak-safa'];

export const isUmraCity = (city: City | null | undefined) => city?.id === UMRA_CITY;

/** Safar qaysi shahardan boshlanadi (bosqichlar bo'lmasa — Makka) */
export const umraStart = (trip: Pick<Trip, 'stops'>): UmraStart => (trip.stops?.[0]?.region === MADINA ? 'madina' : 'makka');

/** Necha kecha Madinada (bosqichlar bo'lmasa — 0) */
export const madinaNights = (trip: Pick<Trip, 'stops'>) => trip.stops?.find((s) => s.region === MADINA)?.nights ?? 0;

/** Safarning jami kechalari */
export const tripNights = (trip: Pick<Trip, 'startDate' | 'endDate'>) => Math.max(0, daysBetween(trip.startDate, trip.endDate));

/** Madinaga tavsiya: kechalarning ~40 foizi (kamida 1, Makkaga ham kamida 1 qolsin) */
export function suggestedMadinaNights(nights: number): number {
  if (nights < 2) return 0;
  return Math.min(nights - 1, Math.max(1, Math.round(nights * 0.4)));
}

/**
 * Umra bosqichlari: Madina va Makka, tanlangan tartibda. Madinaga 0 kecha — faqat Makka (bosqichlarsiz).
 * Mehmonxona hududi — har bosqichning o'z hududi (masjid yonida).
 */
export function umraStops(trip: Pick<Trip, 'startDate' | 'endDate'>, start: UmraStart, madina: number): Stop[] | undefined {
  const total = tripNights(trip);
  const m = Math.max(0, Math.min(total - 1, Math.round(madina)));
  if (m <= 0 || total < 2) return undefined;
  const madinaStop: Stop = { city: UMRA_CITY, region: MADINA, nights: m, hotelArea: 'Masjid an-Nabaviy' };
  const makkaStop: Stop = { city: UMRA_CITY, region: MAKKA, nights: total - m, hotelArea: 'Masjid al-Haram' };
  return start === 'madina' ? [madinaStop, makkaStop] : [makkaStop, madinaStop];
}

export type StopRange = Stop & { start: string; end: string };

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
    out.push({ ...s, start: days[i], end: days[j] });
    i = j;
  });
  return out.filter((r) => r.start <= r.end);
}

/** Shu kuni qaysi bosqichda (o'tish kunida — keyingisi) */
export function stopOn(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, date: string): StopRange | null {
  const r = stopRanges(trip);
  return [...r].reverse().find((s) => s.start <= date && date <= s.end) ?? null;
}

/** Umra amallari tartibi */
export const UMRA_STEPS: { title: string; detail: string }[] = [
  {
    title: tk('Ehrom va niyat'),
    detail: tk("Miqotdan oldin g'usl, ehrom kiyish, ikki rakat namoz va niyat. Shundan keyin talbiya aytiladi."),
  },
  { title: tk('Tavof'), detail: tk("Ka'bani Hajarul-asvad burchagidan boshlab 7 marta aylanish.") },
  {
    title: tk('Ikki rakat va Zamzam'),
    detail: tk('Maqomi Ibrohim orqasida (joy bo‘lmasa — masjidning istalgan joyida) ikki rakat, keyin Zamzam suvi.'),
  },
  { title: tk("Sa'y"), detail: tk('Safo va Marva orasida 7 marta: Safodan boshlanib, Marvada tugaydi.') },
  {
    title: tk('Soch olish'),
    detail: tk('Erkaklar sochni qirdiradi yoki qisqartiradi, ayollar uchidan ozgina kesadi. Ehromdan chiqiladi.'),
  },
];

export type UmraDoc = { id: string; title: string; detail: string; url?: string };

/** Safardan oldin kerakli hujjat va ishlar */
export const UMRA_DOCS: UmraDoc[] = [
  {
    id: 'portal',
    title: tk("haj-umra.gov.uz portalida ro'yxatdan o'tish"),
    detail: tk("2026-yil 1-maydan O'zbekiston fuqarolari uchun majburiy. Safarni faqat litsenziyali tur operator tashkil qiladi."),
    url: 'https://haj-umra.gov.uz',
  },
  {
    id: 'passport',
    title: tk('Pasport'),
    detail: tk('Safar tugagandan keyin ham kamida 6 oy amal qilsin.'),
  },
  {
    id: 'visa',
    title: tk('Umra vizasi (Nusuk)'),
    detail: tk('Saudiya vizasi Nusuk orqali; odatda tur operator rasmiylashtiradi.'),
    url: 'https://www.nusuk.sa',
  },
  {
    id: 'vaccine',
    title: tk('Meningokokk (ACWY) emlash'),
    detail: tk('Saudiyaga kelishdan kamida 10 kun oldin; guvohnomasini oling.'),
  },
  {
    id: 'rawdah',
    title: tk('Ravza ruxsatnomasi'),
    detail: tk('Madinadagi Ravzaga kirish vaqti Nusuk ilovasida oldindan band qilinadi.'),
    url: 'https://www.nusuk.sa',
  },
  {
    id: 'insurance',
    title: tk("Tibbiy sug'urta"),
    detail: tk("Viza bilan birga keladimi — tur operatordan so'rang."),
  },
];

/** Safar haqida asosiy ogohlantirish */
export const UMRA_NOTICE = tk(
  "O'zbekiston fuqarolari uchun 2026-yil 1-maydan Umra faqat haj-umra.gov.uz yagona portalida ro'yxatdan o'tib, Din ishlari qo'mitasi litsenziyasi bor tur operator orqali tashkil etiladi. Borishdan oldin portalda tekshiring.",
);

/** Ehromga qayerda kirish: safar boshlanishiga qarab */
export function miqatNote(start: UmraStart): string {
  return start === 'madina'
    ? tk(
        "Madinadan Makkaga ketayotganda miqot — Zulhulayfa (Abyar Ali). Poyezd u yerda to'xtamaydi: ehromni mehmonxonada kiyib, niyatni poyezd jo'nashidan oldin yoki darhol keyin qiling. Taksi yoki avtobusda — Abyar Ali masjidida.",
      )
    : tk(
        "To'g'ri Jiddaga uchsangiz, miqot havoda kesib o'tiladi: ehromni uyda yoki tranzit aeroportda kiying, niyatni miqotga yetmasdan qiling (samolyotda e'lon qilinadi). Ko'pchilik ulamolar fikricha, Jiddaga qo'ngandan keyin ehromga kirish kech — savol bo'lsa, o'z ustozingizdan so'rang.",
      );
}

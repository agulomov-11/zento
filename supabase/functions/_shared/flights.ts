/**
 * Travelpayouts (Aviasales) javobini ilova uchun qulay ko'rinishga keltirish.
 * Vaqtlar — har bir aeroportning o'z mahalliy vaqtida, "YYYY-MM-DDTHH:MM" ko'rinishida
 * (ilova vaqt mintaqalari bilan ishlamaydi: qo'nish vaqti — shaharda soat nechada qo'nish).
 */

export type Leg = { depart: string; arrive: string; minutes: number; transfers: number };

export type Flight = {
  id: string;
  /** Aviakompaniya IATA kodi, masalan "HY" */
  airline: string;
  flightNumber: string;
  /** Narx — bir kishi uchun, borish-qaytish, AQSh dollarida */
  price: number;
  out: Leg;
  back: Leg | null;
  /** Aviasales'da shu reysni ochadigan havola */
  link: string;
};

/** Travelpayouts v3 prices_for_dates javobidagi bitta yozuv (bizga keraklisi) */
export type RawTicket = {
  price: number;
  airline: string;
  flight_number: string | number;
  departure_at: string;
  return_at?: string;
  transfers: number;
  return_transfers?: number;
  duration_to?: number;
  duration_back?: number;
  duration?: number;
  link: string;
};

/** "2027-05-03T08:40:00+05:00" → "2027-05-03T08:40" (o'sha joyning soati, mintaqasiz) */
export const localPart = (iso: string) => iso.slice(0, 16);

/** UTC vaqtdagi lahzani berilgan mintaqada "YYYY-MM-DDTHH:MM" qilib yozadi */
export function inZone(ms: number, tz: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

/** Travelpayouts hamkor raqami (ochiq: har bir havolada ko'rinadi) — sotuvdan ulush shu raqamga yoziladi */
export const DEFAULT_MARKER = '817778';

export function normalize(t: RawTicket, destTz: string, originTz: string, marker: string): Flight | null {
  if (!t.departure_at || !t.price) return null;
  const outMin = t.duration_to ?? t.duration ?? 0;
  if (!outMin) return null;
  const outStart = Date.parse(t.departure_at);
  const out: Leg = {
    depart: localPart(t.departure_at),
    arrive: inZone(outStart + outMin * 60_000, destTz),
    minutes: outMin,
    transfers: t.transfers ?? 0,
  };
  let back: Leg | null = null;
  if (t.return_at && t.duration_back) {
    back = {
      depart: localPart(t.return_at),
      arrive: inZone(Date.parse(t.return_at) + t.duration_back * 60_000, originTz),
      minutes: t.duration_back,
      transfers: t.return_transfers ?? 0,
    };
  }
  const sep = t.link.includes('?') ? '&' : '?';
  return {
    id: `${t.airline}${t.flight_number}-${out.depart}`,
    airline: t.airline,
    flightNumber: String(t.flight_number),
    price: Math.round(t.price),
    out,
    back,
    link: `https://www.aviasales.com${t.link}${marker ? `${sep}marker=${encodeURIComponent(marker)}` : ''}`,
  };
}

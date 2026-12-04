import { Alert, Platform } from 'react-native';
import { ExpenseCategory } from './types';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

/** "YYYY-MM-DD" ni mahalliy Date ga aylantiradi; noto'g'ri bo'lsa null */
export function parseDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d;
}

export function toISO(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const todayISO = () => toISO(new Date());

export function formatDate(s: string, withWeekday = false): string {
  const d = parseDate(s);
  if (!d) return s;
  const base = `${d.getDate()}-${MONTHS[d.getMonth()]}`;
  return withWeekday ? `${base}, ${WEEKDAYS[d.getDay()]}` : base;
}

export function formatRange(start: string, end: string): string {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b) return `${start} – ${end}`;
  const year = b.getFullYear();
  return `${formatDate(start)} – ${formatDate(end)} ${year}`;
}

const DAY = 24 * 60 * 60 * 1000;

export function daysBetween(start: string, end: string): number {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

/** Sayohatning barcha kunlari ro'yxati */
export function tripDays(start: string, end: string): string[] {
  const a = parseDate(start);
  const n = daysBetween(start, end);
  if (!a || n < 0) return [];
  const out: string[] = [];
  for (let i = 0; i <= Math.min(n, 365); i++) {
    out.push(toISO(new Date(a.getFullYear(), a.getMonth(), a.getDate() + i)));
  }
  return out;
}

export type TripStatus = { label: string; kind: 'upcoming' | 'active' | 'past' };

export function tripStatus(start: string, end: string): TripStatus {
  const today = todayISO();
  if (today < start) {
    const n = daysBetween(today, start);
    return { label: n === 1 ? 'Ertaga boshlanadi' : `${n} kundan keyin`, kind: 'upcoming' };
  }
  if (today > end) return { label: 'Yakunlangan', kind: 'past' };
  const day = daysBetween(start, today) + 1;
  const total = daysBetween(start, end) + 1;
  return { label: `Davom etmoqda · ${day}/${total}-kun`, kind: 'active' };
}

/** 1234567 -> "1 234 567" */
export function formatMoney(n: number, currency = ''): string {
  const neg = n < 0;
  const [int, frac] = Math.abs(Math.round(n * 100) / 100).toString().split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${neg ? '-' : ''}${grouped}${frac ? ',' + frac : ''}${currency ? ' ' + currency : ''}`;
}

export function parseAmount(s: string): number {
  const n = Number(s.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

export const CATEGORIES: { key: ExpenseCategory; label: string; icon: string }[] = [
  { key: 'transport', label: 'Transport', icon: '✈️' },
  { key: 'turar', label: 'Turar joy', icon: '🏨' },
  { key: 'ovqat', label: 'Ovqat', icon: '🍽️' },
  { key: 'kongilochar', label: "Ko'ngilochar", icon: '🎡' },
  { key: 'xarid', label: 'Xaridlar', icon: '🛍️' },
  { key: 'boshqa', label: 'Boshqa', icon: '📦' },
];

export const categoryInfo = (k: ExpenseCategory) => CATEGORIES.find((c) => c.key === k) ?? CATEGORIES[5];

export const DEFAULT_PACKING = [
  'Pasport / ID karta',
  'Chiptalar',
  'Telefon quvvatlagichi',
  'Powerbank',
  'Kiyimlar',
  'Gigiyena vositalari',
  'Dori-darmonlar',
  'Naqd pul va karta',
];

type ConfirmHandler = (title: string, message: string, onOk: () => void) => void;
let webConfirm: ConfirmHandler | null = null;
/** Web'da tasdiqlash oynasini ko'rsatuvchi komponentni ro'yxatdan o'tkazish */
export const setConfirmHandler = (h: ConfirmHandler | null) => {
  webConfirm = h;
};

/** Web va mobil uchun tasdiqlash oynasi */
export function confirm(title: string, message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    // Brauzerning window.confirm'i ba'zi joylarda (masalan, iframe ichida) bloklanadi,
    // shuning uchun ilovaning o'z oynasi ishlatiladi.
    webConfirm?.(title, message, onOk);
    return;
  }
  Alert.alert(title, message, [
    { text: 'Bekor qilish', style: 'cancel' },
    { text: "O'chirish", style: 'destructive', onPress: onOk },
  ]);
}

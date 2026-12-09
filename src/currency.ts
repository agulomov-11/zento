import { createContext, useContext } from 'react';
import { tr, tk } from './i18n';

/** Ilovada tanlash mumkin bo'lgan valyutalar */
export type CurrencyCode = "so'm" | 'USD' | 'RUB';

export type CurrencyInfo = {
  code: CurrencyCode;
  label: string;
  /** 1 AQSh dollari necha birlik (taxminiy kurs) */
  perUsd: number;
  /** Narxni yaxlitlash qadami */
  step: number;
};

/** Internet bo'lmaganda ishlatiladigan taxminiy kurslar */
const FALLBACK = { uzs: 12700, rub: 82 };

/**
 * Kurslar. Narxlar bazada dollarda saqlanadi va shu kurs bilan ko'rsatiladi.
 * Ilova ochilganda Markaziy bank kursi bilan yangilanadi (setRates).
 */
export const CURRENCIES: CurrencyInfo[] = [
  { code: "so'm", label: tk("So'm"), perUsd: FALLBACK.uzs, step: 1000 },
  { code: 'USD', label: 'USD $', perUsd: 1, step: 1 },
  { code: 'RUB', label: 'RUB ₽', perUsd: FALLBACK.rub, step: 10 },
];

/** Kunlik kurs: 1 dollar necha so'm va necha rubl */
export type Rates = { uzs: number; rub: number; /** Kurs sanasi (YYYY-MM-DD) */ date: string };

/** Yangi kurslarni qo'llaydi (null — taxminiy kurslarga qaytadi) */
export function setRates(r: Rates | null) {
  CURRENCIES[0].perUsd = r?.uzs ?? FALLBACK.uzs;
  CURRENCIES[2].perUsd = r?.rub ?? FALLBACK.rub;
}

/** Kurslar yoki narx jadvali yangilanganda o'zgaradi — narx ko'rsatadigan komponentlar qayta chiziladi */
export const RatesContext = createContext(0);

export const DEFAULT_CURRENCY: CurrencyCode = "so'm";

/** Eski sayohatlardagi erkin yozilgan valyutani tanilgan kodga aylantiradi */
export function normCurrency(c: string | undefined | null): CurrencyCode {
  const s = (c ?? '')
    .trim()
    .toLowerCase()
    .replace(/[‘’`ʻʼ]/g, "'");
  if (['usd', '$', 'dollar', 'доллар'].includes(s)) return 'USD';
  if (['rub', 'rubl', '₽', 'руб', 'рубль', 'rur'].includes(s)) return 'RUB';
  return "so'm";
}

export const currencyInfo = (c: string) => CURRENCIES.find((x) => x.code === normCurrency(c)) ?? CURRENCIES[0];

const group = (n: number) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Dollardagi narxni tanlangan valyutada: "~$12", "~152 000 so'm", "~990 ₽"; 0 — "Bepul" */
export function formatPrice(usd: number, c: string): string {
  if (usd === 0) return tr('Bepul');
  const info = currencyInfo(c);
  if (info.code === 'USD') return `~$${Math.max(1, Math.round(usd))}`;
  const v = Math.max(info.step, Math.round((usd * info.perUsd) / info.step) * info.step);
  return info.code === 'RUB' ? `~${group(v)} ₽` : tr("~{group} so'm", { group: group(v) });
}

/** Dollardagi summani tanlangan valyutaga (butun songa yaxlitlab; toUsd bilan qaytsa — o'zi chiqadi) */
export const fromUsd = (usd: number, c: string) => Math.round(usd * currencyInfo(c).perUsd);

/** Tanlangan valyutadagi summani dollarga (byudjetni solishtirish uchun) */
export const toUsd = (amount: number, c: string) => amount / currencyInfo(c).perUsd;

/** Joriy ko'rinishdagi valyuta: ilova sozlamasi yoki ochiq sayohatniki */
export const CurrencyContext = createContext<CurrencyCode>(DEFAULT_CURRENCY);

/** Komponentlar uchun: dollardagi narxni joriy valyutada formatlaydi */
export function usePrice(): (usd: number) => string {
  const c = useContext(CurrencyContext);
  useContext(RatesContext);
  return (usd: number) => formatPrice(usd, c);
}

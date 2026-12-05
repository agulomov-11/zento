import { useSyncExternalStore } from 'react';
import { EN } from './en';

/** Ilova tillari: o'zbek va ingliz */
export type Lang = 'uz' | 'en';

export const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: 'uz', short: "O'z", name: "O'zbekcha" },
  { code: 'en', short: 'En', name: 'English' },
];

export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.code === v);

let current: Lang = 'uz';
const listeners = new Set<() => void>();

export const getLang = () => current;

/** Tilni almashtiradi: obuna bo'lgan hamma komponentlar qayta chiziladi */
export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  listeners.forEach((l) => l());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export type Vars = Record<string, string | number>;

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

/**
 * Tarjima: kalit — o'zbekcha matnning o'zi. Inglizcha lug'atda bo'lmasa — o'zbekcha qoladi.
 * `{n}` — o'rinbosarlar.
 */
export function tr(uz: string, vars?: Vars): string {
  return fill(current === 'en' ? (EN[uz] ?? uz) : uz, vars);
}

/** Inglizcha tarjimasi bormi (testlar uchun) */
export const hasTranslation = (uz: string) => uz in EN;

/**
 * Komponent ichida: til o'zgarganda qayta chiziladi.
 * `tr` — oddiy funksiya, uni bog'liqliklarga qo'shish shart emas, `lang` esa useMemo'ga qo'shiladi.
 */
export function useI18n() {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  return { lang, tr };
}

/** Modul darajasidagi matnni belgilaydi (tarjima ko'rsatishda — tr(matn)) */
export const tk = (uz: string) => uz;

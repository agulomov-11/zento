import { useSyncExternalStore } from 'react';
import { toCyrillic } from './translit';
import { EN } from './en';
import { RU } from './ru';

/** Ilova tillari: o'zbek (lotin), o'zbek (kirill), rus, ingliz */
export type Lang = 'uz' | 'uzc' | 'ru' | 'en';

export const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: 'uz', short: "O'z", name: "O'zbekcha" },
  { code: 'uzc', short: 'Ўз', name: 'Ўзбекча' },
  { code: 'ru', short: 'Ру', name: 'Русский' },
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
  cyrCache.clear();
  listeners.forEach((l) => l());
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

const DICTS: Partial<Record<Lang, Record<string, string>>> = { ru: RU, en: EN };
const cyrCache = new Map<string, string>();

export type Vars = Record<string, string | number>;

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s);

/**
 * Tarjima: kalit — o'zbekcha (lotin) matnning o'zi. Lug'atda bo'lmasa — o'zbekcha qoladi.
 * Kirill — avtomatik transliteratsiya. `{n}` — o'rinbosarlar.
 */
export function tr(uz: string, vars?: Vars): string {
  if (current === 'uz') return fill(uz, vars);
  if (current === 'uzc') {
    let c = cyrCache.get(uz);
    if (c === undefined) {
      c = toCyrillic(uz);
      cyrCache.set(uz, c);
    }
    // O'rinbosar qiymatlari (masalan, joy nomi) ham kirillga
    return fill(c, vars && Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'string' ? toCyrillic(v) : v])));
  }
  return fill(DICTS[current]?.[uz] ?? uz, vars);
}

/** Lug'atda tarjimasi bormi (testlar va ma'lumot uchun) */
export const hasTranslation = (lang: 'ru' | 'en', uz: string) => uz in (DICTS[lang] ?? {});

/**
 * Komponent ichida: til o'zgarganda qayta chiziladi.
 * `tr` — oddiy funksiya, uni bog'liqliklarga qo'shish shart emas, `lang` esa useMemo'ga qo'shiladi.
 */
export function useI18n() {
  const lang = useSyncExternalStore(subscribe, getLang, getLang);
  return { lang, tr };
}

/** Modul darajasidagi matnni belgilaydi (tarjima ko'rsatishda — t(matn)) */
export const tk = (uz: string) => uz;

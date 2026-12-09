import AsyncStorage from '@react-native-async-storage/async-storage';
import { todayISO } from './utils';
import { CurrencyCode, DEFAULT_CURRENCY } from './currency';
import { User } from './auth';
import { isLang, Lang, setLang, tk } from './i18n';

export type Tier = 'free' | 'plus' | 'pro';

export type Settings = {
  name: string;
  /** Uchish shahri (aviachipta havolalari uchun) — IATA kodi */
  departure: string;
  tier: Tier;
  /** Tariflar oynasi birinchi ochilishda ko'rsatildimi */
  onboarded: boolean;
  /** AI so'rovlari: qaysi kun va nechta ishlatildi */
  aiDate: string;
  aiUsed: number;
  /** Narxlar ko'rsatiladigan valyuta (yangi sayohat uchun ham standart) */
  currency: CurrencyCode;
  /** Kirgan foydalanuvchi (null — kirilmagan) */
  user: User | null;
  /** "Meni eslab qol" — o'chiq bo'lsa, ilova yopilganda hisobdan chiqiladi */
  remember: boolean;
  /** Hisobsiz (mehmon) foydalanish */
  guest: boolean;
  /** Ilova tili */
  lang: Lang;
  /** Kun rejasi namoz vaqtlari atrofida tuzilsinmi (Umra safarida — doim) */
  prayers: boolean;
  /** Bir marta ko'rsatiladigan eslatmalar: tanishib chiqilganlari (masalan, 'umra-guide') */
  seen: string[];
};

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  departure: 'TAS',
  tier: 'free',
  onboarded: false,
  aiDate: '',
  aiUsed: 0,
  currency: DEFAULT_CURRENCY,
  user: null,
  remember: true,
  guest: false,
  lang: 'uz',
  prayers: false,
  seen: [],
};

const KEY = 'zento.settings.v1';

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const s: Settings = raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    if (!isLang(s.lang)) s.lang = 'uz';
    setLang(s.lang);
    return s.user && !s.remember ? { ...s, user: null } : s;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(s: Settings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // keyingi o'zgarishda qayta saqlanadi
  }
}

/** Tarif rejalari (narxlar keyin aniqlanadi) */
export const TIERS: { id: Tier; name: string; icon: string; aiPerDay: number | null; perks: string[]; soon: boolean }[] = [
  {
    id: 'free',
    name: tk('Bepul'),
    icon: 'gift',
    aiPerDay: 10,
    soon: false,
    perks: [tk('Kuniga 10 ta AI savol'), tk('Har kunga Zento taklifi'), tk('Byudjet va jomadon')],
  },
  {
    id: 'plus',
    name: 'Plus',
    icon: 'star',
    aiPerDay: 50,
    soon: true,
    perks: [tk('Kuniga 50 ta AI savol'), tk('Butun sayohatga AI reja'), tk('Reklamasiz va ustuvor yordam')],
  },
  {
    id: 'pro',
    name: 'Pro',
    icon: 'award',
    aiPerDay: null,
    soon: true,
    perks: [tk('Cheksiz AI savollar'), tk('Guruh sayohatlari'), tk("Yangi imkoniyatlar birinchi bo'lib")],
  },
];

/** Bugun qolgan AI savollar soni (null — cheksiz) */
export function aiLeft(s: Settings): number | null {
  const tier = TIERS.find((t) => t.id === s.tier) ?? TIERS[0];
  if (tier.aiPerDay === null) return null;
  const used = s.aiDate === todayISO() ? s.aiUsed : 0;
  return Math.max(0, tier.aiPerDay - used);
}

export function aiLimit(s: Settings): number | null {
  return (TIERS.find((t) => t.id === s.tier) ?? TIERS[0]).aiPerDay;
}

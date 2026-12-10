export type Activity = {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM yoki ''
  title: string;
  place: string;
  note: string;
  done: boolean;
  /** Zento bazasidagi joy (taklifdan qo'shilgan bo'lsa) */
  placeId?: string;
  kind?: string;
  /** Taxminiy narx, USD, 1 kishi uchun */
  cost?: number;
};

export type ExpenseCategory = 'transport' | 'turar' | 'ovqat' | 'kongilochar' | 'xarid' | 'boshqa';

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
};

export type PackingItem = {
  id: string;
  name: string;
  packed: boolean;
};

/**
 * Safar bosqichi: shahar (yoki uning uzoq qismi, masalan Madina) da bir necha kecha.
 * Bosqichlar ketma-ket: birining oxirgi kuni — keyingisiga o'tish kuni.
 */
export type Stop = {
  /** Zento bazasidagi shahar id */
  city: string;
  /** Shaharning uzoq hudud guruhi (City.regions indeksi), masalan Makka — 0, Madina — 1 */
  region?: number;
  nights: number;
  hotelArea?: string;
  /** Mehmonxona: bir xona, bir kecha, dollarda — foydalanuvchi kiritgan (bron qilgandan keyin) */
  hotelPrice?: number;
  /** Oldingi bosqichdan bu yerga qanday kelinadi (tanlanmagan bo'lsa — tavsiya qilingani) */
  transfer?: 'train' | 'bus' | 'flight' | 'car';
};

/** Namoz vaqtlari: bomdod, quyosh, peshin, asr, shom, xufton ("HH:MM", mahalliy vaqt) */
export type PrayerTimes = [string, string, string, string, string, string];

/** Safar kunlari uchun saqlangan namoz vaqtlari (internetdan yoki telefonda hisoblangan) */
export type TripPrayers = {
  /** Qaysi joy, usul va sanalar uchun — o'zgarsa qayta olinadi */
  key: string;
  source: 'aladhan' | 'calc';
  days: Record<string, PrayerTimes>;
};

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  currency: string;
  activities: Activity[];
  expenses: Expense[];
  packing: PackingItem[];
  createdAt: number;
  /** Byudjet uslubi: 1 — tejamkor, 2 — o'rtacha, 3 — hashamatli */
  style?: 1 | 2 | 3;
  /**
   * Reja byudjetga moslab tuzilgan bo'lsa: foydalanuvchi tanlagan uslub (style undan arzonroq bo'lishi mumkin),
   * olib tashlangan pullik joylar soni va reja byudjetga sig'dimi
   */
  budgetFit?: { chosen: 1 | 2 | 3; removed: number; fits: boolean };
  /** Birinchi kuni shaharga yetib kelish vaqti (HH:MM), ixtiyoriy */
  arrival?: string;
  /** Oxirgi kuni ketish (reys) vaqti (HH:MM), ixtiyoriy */
  departure?: string;
  /** Mehmonxona qaysi hududda (shahar bazasidagi hudud nomi), ixtiyoriy */
  hotelArea?: string;
  /** Mehmonxona: bir xona, bir kecha, dollarda — foydalanuvchi kiritgan (bosqichsiz safar uchun) */
  hotelPrice?: number;
  /** Bir necha bosqichli safar (Umra: Madina → Makka). Bo'lmasa — butun safar bitta shaharda */
  stops?: Stop[];
  /** Namoz vaqtlari (yuklab olingan bo'lsa) */
  prayers?: TripPrayers;
  /** Necha kishi (bo'lmasa — 1) */
  travelers?: number;
  /** Mehmonxonada nechta xona (bo'lmasa — har 2 kishiga bittadan) */
  rooms?: number;
  /** Aviabilet: bir kishi uchun, borish-qaytish, dollarda (tanlangan reys yoki qo'lda) */
  flightPrice?: number;
  /**
   * Aviabilet narxi qayerdan: manual — qo'lda (hech qachon o'zgarmaydi), picked — tanlangan reys
   * (flightId bo'yicha yangilanadi), auto — eng arzon reys (har tekshiruvda yangilanadi)
   */
  flightSource?: 'manual' | 'picked' | 'auto';
  /** Tanlangan reys id (picked) */
  flightId?: string;
  /** Reysni sotib olish havolasi (tanlangan yoki eng arzon reys) */
  flightLink?: string;
  /** Narx oxirgi marta qachon tekshirilgan (ms) */
  flightCheckedAt?: number;
  /** Qaysi aeroportdan uchish uchun tekshirilgan (sozlamada o'zgarsa — qayta tekshiriladi) */
  flightFrom?: string;
  /** Belgilangan hujjatlar va bronlar ("doc:passport", "book:flight", "book:hotel-0") */
  checked?: string[];
  /** Oxirgi o'zgarish vaqti (sinxronlash uchun) */
  updatedAt?: number;
};

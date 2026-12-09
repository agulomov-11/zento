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
  /** Birinchi kuni shaharga yetib kelish vaqti (HH:MM), ixtiyoriy */
  arrival?: string;
  /** Oxirgi kuni ketish (reys) vaqti (HH:MM), ixtiyoriy */
  departure?: string;
  /** Mehmonxona qaysi hududda (shahar bazasidagi hudud nomi), ixtiyoriy */
  hotelArea?: string;
  /** Bir necha bosqichli safar (Umra: Madina → Makka). Bo'lmasa — butun safar bitta shaharda */
  stops?: Stop[];
  /** Oxirgi o'zgarish vaqti (sinxronlash uchun) */
  updatedAt?: number;
};

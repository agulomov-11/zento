/** Tayyor namunalar: bir bosishda yo'nalish, kunlar va nom — keyin hammasini o'zgartirish mumkin */
import { Stop } from './types';

export type TripTemplate = {
  id: string;
  icon: string;
  /** Tugmadagi nom (tarjima kaliti) */
  title: string;
  /** Safar nomi */
  name: string;
  /** Asosiy shahar (bitta shaharli namuna) */
  destination: string;
  /** Ko'p shaharli namuna */
  stops?: Stop[];
  nights: number;
};

export const TEMPLATES: TripTemplate[] = [
  { id: 'umra', icon: '🕋', title: 'Umra · 10 kun', name: 'Umra', destination: 'Makka va Madina', nights: 9 },
  {
    id: 'turkiya',
    icon: '🇹🇷',
    title: 'Turkiya · Istanbul + Antalya',
    name: 'Turkiya',
    destination: 'Istanbul',
    stops: [
      { city: 'istanbul', nights: 4 },
      { city: 'antalya', nights: 3 },
    ],
    nights: 7,
  },
  {
    id: 'uzbekiston',
    icon: '🇺🇿',
    title: 'Samarqand · Buxoro · Xiva',
    name: "O'zbekiston bo'ylab",
    destination: 'Samarqand',
    stops: [
      { city: 'samarqand', nights: 2 },
      { city: 'buxoro', nights: 2 },
      { city: 'xiva', nights: 2 },
    ],
    nights: 6,
  },
  { id: 'dubay', icon: '🇦🇪', title: 'Dubay · 5 kun', name: 'Dubay', destination: 'Dubay', nights: 4 },
];

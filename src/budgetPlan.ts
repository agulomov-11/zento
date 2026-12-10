/**
 * Byudjetga qarab reja: tanlangan uslub (tejamkor / o'rtacha / hashamatli) byudjetga sig'sa — shu uslubda;
 * sig'masa — arzonroq uslubga tushiladi (arzonroq mehmonxona va ovqat, qimmat qo'shimcha joylarsiz);
 * u ham sig'masa — eng qimmat pullik joylar olib tashlanadi (faqat shu bilan sig'sa).
 * Byudjet berilmagan bo'lsa — oddiy tezkor reja.
 */
import { toUsd } from './currency';
import { quickPlan } from './quickPlan';
import { tripCity } from './stops';
import { tripCost } from './tripCost';
import { Trip } from './types';

type Style = 1 | 2 | 3;

export function planForBudget(trip: Trip, from = 'TAS'): Trip {
  const city = tripCity(trip);
  if (!city || !(trip.budget > 0)) return quickPlan(trip);
  const limit = toUsd(trip.budget, trip.currency);
  const chosen: Style = trip.style ?? 2;
  const total = (t: Trip) => tripCost(t, city, from)?.total ?? 0;

  for (let s = chosen; s >= 1; s--) {
    const t = quickPlan({ ...trip, style: s as Style });
    if (total(t) <= limit) return { ...t, budgetFit: { chosen, removed: 0, fits: true } };
  }

  // Eng arzon uslub ham sig'madi: pullik joylarni qimmatidan boshlab olib tashlab ko'ramiz
  const cheapest = quickPlan({ ...trip, style: 1 });
  const paid = cheapest.activities
    .filter((a) => a.kind !== 'ovqat' && a.kind !== 'din' && (a.cost ?? 0) > 0)
    .sort((a, b) => (b.cost ?? 0) - (a.cost ?? 0));
  let t = cheapest;
  for (let i = 0; i < paid.length; i++) {
    t = { ...t, activities: t.activities.filter((a) => a.id !== paid[i].id) };
    if (total(t) <= limit) return { ...t, budgetFit: { chosen, removed: i + 1, fits: true } };
  }
  // Joylarsiz ham sig'maydi (asosiy xarajat — yo'l va mehmonxona): to'liq tejamkor reja, farqi ko'rsatiladi
  return { ...cheapest, budgetFit: { chosen, removed: 0, fits: false } };
}

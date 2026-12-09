import { fromUsd } from './currency';
import { Activity, ExpenseCategory, Trip } from './types';
import { travelersOf } from './tripCost';

/** Rejadagi ishning narxi sayohat valyutasida (bazada — dollarda, bir kishi uchun) */
export const activityCost = (a: Activity, currency: string) => (a.cost && a.cost > 0 ? fromUsd(a.cost, currency) : 0);

/** Rejadagi ishning hammaga narxi (bir kishilik narx × kishilar soni) */
export const activityTotal = (a: Activity, trip: Pick<Trip, 'currency' | 'travelers'>) =>
  activityCost(a, trip.currency) * travelersOf(trip);

/** Reja ishining byudjetdagi toifasi: ovqatlanish — "Ovqat", qolgani — "Ko'ngilochar" */
export const activityCategory = (a: Activity): ExpenseCategory => (a.kind === 'ovqat' ? 'ovqat' : 'kongilochar');

export type BudgetSummary = {
  /** Qo'lda yozilgan xarajatlar */
  expenses: number;
  /** Bajarildi deb belgilangan reja ishlari (kishilar soniga ko'paytirilgan) */
  done: number;
  /** Hali bajarilmagan (rejadagi) ishlar */
  pending: number;
  /** Sarflangan: xarajatlar + bajarilgan ishlar */
  spent: number;
  /** Reja bo'yicha jami: sarflangan + qolgan rejalar */
  projected: number;
  /** Toifalar bo'yicha sarflangan */
  byCategory: Record<ExpenseCategory, number>;
  /** Narxi bor, bajarilgan reja ishlari */
  doneItems: Activity[];
};

/** Byudjet hisobi: qo'lda yozilgan xarajatlar va rejada belgilangan ishlar */
export function budgetSummary(trip: Trip): BudgetSummary {
  const byCategory: Record<ExpenseCategory, number> = { transport: 0, turar: 0, ovqat: 0, kongilochar: 0, xarid: 0, boshqa: 0 };
  let expenses = 0;
  for (const e of trip.expenses) {
    expenses += e.amount;
    byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;
  }
  let done = 0;
  let pending = 0;
  const doneItems: Activity[] = [];
  for (const a of trip.activities) {
    const c = activityTotal(a, trip);
    if (!c) continue;
    if (a.done) {
      done += c;
      byCategory[activityCategory(a)] += c;
      doneItems.push(a);
    } else pending += c;
  }
  const spent = expenses + done;
  return { expenses, done, pending, spent, projected: spent + pending, byCategory, doneItems };
}

import { BudgetStyle, DayPart, MealType, Place, PlaceKind } from './types';

/** Diqqatga sazovor joy */
export const s = (
  id: string,
  name: string,
  kind: PlaceKind,
  area: string,
  hours: number,
  cost: number,
  time: DayPart,
  priority: 1 | 2 | 3,
  tip: string,
  extra: Partial<Place> = {},
): Place => ({ id, name, kind, area, hours, cost, time, priority, tip, ...extra });

/** Ovqatlanish joyi */
export const f = (id: string, name: string, area: string, tier: BudgetStyle, cost: number, meal: MealType, tip: string): Place => ({
  id,
  name,
  kind: 'ovqat',
  area,
  hours: meal === 'shirinlik' ? 0.5 : 1,
  cost,
  time: meal === 'kechki' ? 'kechqurun' : 'kunduz',
  priority: 2,
  tip,
  tier,
  meal,
  icon: meal === 'shirinlik' ? '🍰' : undefined,
});

export const CHURCH = { icon: '⛪' };

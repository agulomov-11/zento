export type Activity = {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM yoki ''
  title: string;
  place: string;
  note: string;
  done: boolean;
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
};

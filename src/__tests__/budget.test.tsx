import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { budgetSummary } from '../budget';
import ActivityForm from '../components/ActivityForm';
import BudgetTab from '../screens/trip/BudgetTab';
import { Activity, Trip } from '../types';

const act = (id: string, cost: number | undefined, done: boolean, kind?: Activity['kind']): Activity => ({
  id,
  date: '2027-01-14',
  time: '10:00',
  title: id,
  place: '',
  note: '',
  done,
  cost,
  kind,
});

const trip: Trip = {
  id: 'b1',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-16',
  budget: 100,
  currency: 'USD',
  activities: [
    act('Muzey', 30, true, 'muzey'),
    act('Tushlik', 15, true, 'ovqat'),
    act('Kruiz', 70, false, 'tajriba'),
    act('Sayr', 0, true),
  ],
  expenses: [{ id: 'e1', title: 'Taksi', amount: 20, category: 'transport', date: '2027-01-14' }],
  packing: [],
  createdAt: 0,
};

describe('budgetSummary', () => {
  it('bajarilgan reja ishlari sarflanganga, qolganlari rejaga qo‘shiladi', () => {
    const s = budgetSummary(trip);
    expect(s.expenses).toBe(20);
    expect(s.done).toBe(45);
    expect(s.pending).toBe(70);
    expect(s.spent).toBe(65);
    expect(s.projected).toBe(135);
    expect(s.byCategory.ovqat).toBe(15);
    expect(s.byCategory.kongilochar).toBe(30);
    expect(s.byCategory.transport).toBe(20);
    expect(s.doneItems.map((a) => a.id)).toEqual(['Muzey', 'Tushlik']);
  });

  it('dollardagi narx sayohat valyutasiga o‘giriladi', () => {
    const s = budgetSummary({ ...trip, currency: "so'm", expenses: [] });
    expect(s.done).toBe(45 * 12700);
  });
});

describe('BudgetTab', () => {
  it('sarflangan va reja bo‘yicha jamini ko‘rsatadi, belgini qaytarib olish mumkin', async () => {
    const onChange = jest.fn();
    await render(<BudgetTab trip={trip} dayCount={3} onChange={onChange} />);
    expect(screen.getByText('65 USD')).toBeTruthy();
    expect(screen.getByText('135 USD')).toBeTruthy();
    expect(screen.getByText('Reja byudjetdan 35 USD oshadi')).toBeTruthy();
    await fireEvent.press(screen.getAllByLabelText('Belgini olib tashlash')[0]);
    const next = onChange.mock.calls[0][0] as Trip;
    expect(next.activities.filter((a) => a.done).length).toBe(2);
  });
});

describe('ActivityForm narxi', () => {
  it('narx sayohat valyutasida kiritiladi va dollarda saqlanadi', async () => {
    const onSave = jest.fn();
    await render(<ActivityForm visible date="2027-01-14" currency="so'm" onClose={() => {}} onSave={onSave} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Registon maydoniga sayr'), 'Hammom');
    await fireEvent.changeText(screen.getByPlaceholderText('0'), '254000');
    await fireEvent.press(screen.getByText('Saqlash'));
    const a = onSave.mock.calls[0][0] as Activity;
    expect(a.cost).toBeCloseTo(20, 5);
  });

  it('narx o‘zgartirilmasa — aniq qiymat saqlanadi', async () => {
    const onSave = jest.fn();
    await render(
      <ActivityForm visible date="2027-01-14" currency="so'm" initial={act('Muzey', 12.3, false)} onClose={() => {}} onSave={onSave} />,
    );
    await fireEvent.press(screen.getByText('Saqlash'));
    expect((onSave.mock.calls[0][0] as Activity).cost).toBe(12.3);
  });
});

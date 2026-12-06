import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import TripPlanSheet from '../components/TripPlanSheet';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { Trip } from '../types';

const samarqand = CITIES.find((c) => c.id === 'samarqand') as City;

const trip: Trip = {
  id: 't1',
  name: 'Samarqand',
  destination: 'Samarqand',
  startDate: '2027-05-03',
  endDate: '2027-05-05',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};

describe('TripPlanSheet', () => {
  it("reys → mehmonxona → joylar → reja; rejaga qo'shganda vaqt va mehmonxona ham saqlanadi", async () => {
    const onApply = jest.fn();
    await render(<TripPlanSheet visible trip={trip} city={samarqand} onClose={() => {}} onApply={onApply} />);

    // 1) Reys vaqti va mehmonxona
    // Vaqt bosib tanlanadi: maydon → soat → daqiqa
    await fireEvent.press(screen.getByLabelText(/^Uchib kelish/));
    await fireEvent.press(screen.getByLabelText('10:00'));
    await fireEvent.press(screen.getByLabelText(':00'));
    await fireEvent.press(screen.getByLabelText(/^Uchib ketish/));
    await fireEvent.press(screen.getByLabelText('19:00'));
    await fireEvent.press(screen.getByLabelText(':30'));
    await fireEvent.press(screen.getByText('Registon'));
    await fireEvent.press(screen.getByText('Keyingi: joylarni tanlash'));

    // 2) Joylar: 1-darajalilari belgilangan, shahar tashqarisi alohida guruhda
    expect(screen.getByText('Shahar tashqarisi — alohida kun')).toBeTruthy();
    await fireEvent.press(screen.getByText('Reja tuzish'));

    // 3) Reja: kelish va ketish kunlari belgilangan
    expect(screen.getByText('Kelish kuni')).toBeTruthy();
    expect(screen.getByText('Ketish kuni')).toBeTruthy();
    await fireEvent.press(screen.getByText(/Rejaga qo'shish/));

    expect(onApply).toHaveBeenCalledTimes(1);
    const [plans, patch] = onApply.mock.calls[0] as [{ date: string; items: unknown[] }[], Partial<Trip>];
    expect(patch).toEqual({ arrival: '10:00', departure: '19:30', hotelArea: 'Registon' });
    expect(plans.length).toBeGreaterThan(0);
    expect(plans.every((p) => p.items.length > 0)).toBe(true);
  });

  it("vaqtni bilmasa ham davom etadi: 'Bilmayman' maydonni bo'shatadi", async () => {
    const onApply = jest.fn();
    await render(<TripPlanSheet visible trip={{ ...trip, arrival: '09:00' }} city={samarqand} onClose={() => {}} onApply={onApply} />);
    expect(screen.getByText('09:00')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Uchib kelish/));
    await fireEvent.press(screen.getByText('Bilmayman'));
    expect(screen.queryByText('09:00')).toBeNull();
    await fireEvent.press(screen.getByText('Keyingi: joylarni tanlash'));
    expect(screen.getByText('Reja tuzish')).toBeTruthy();
  });
});

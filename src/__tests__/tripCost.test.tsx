import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { budgetSummary } from '../budget';
import TripCostCard from '../components/TripCostCard';
import TripForm from '../components/TripForm';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { estimateFlightUsd } from '../flights';
import { roomsOf, tripCost } from '../tripCost';
import { Trip } from '../types';

const city = (id: string) => CITIES.find((c) => c.id === id) as City;
const base: Trip = {
  id: 't',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-18', // 4 kecha, 5 kun
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  travelers: 2,
};
const line = (c: ReturnType<typeof tripCost>, k: string) => c!.lines.find((l) => l.key === k)!;

describe('tripCost', () => {
  it('Istanbul, 2 kishi, o‘rtacha uslub: har bir xarajat turi', () => {
    const c = tripCost(base, city('istanbul'), 'TAS')!;
    expect(c.nights).toBe(4);
    expect(c.days).toBe(5);
    expect(c.rooms).toBe(1);
    expect(line(c, 'hotel').usd).toBe(95 * 4);
    expect(line(c, 'food').usd).toBe(40 * 5 * 2);
    expect(line(c, 'transport').usd).toBe(5 * 5 * 2 + 35 * 2);
    expect(line(c, 'docs').usd).toBe(1.5 * 5 * 2); // vizasiz, faqat sug'urta
    const flight = line(c, 'flight');
    expect(flight.usd).toBe(estimateFlightUsd('TAS', city('istanbul')) * 2);
    expect(flight.estimate).toBe(true);
    expect(c.total).toBeCloseTo(c.lines.reduce((s, l) => s + l.usd, 0));
    expect(c.perPerson).toBeCloseTo(c.total / 2);
  });

  it('tanlangan reys narxi va rejadagi joylar kishilar soniga ko‘paytiriladi', () => {
    const trip: Trip = {
      ...base,
      flightPrice: 300,
      activities: [
        { id: 'a', date: '2027-01-15', time: '', title: 'Muzey', place: '', note: '', done: false, cost: 20, kind: 'muzey' },
        { id: 'b', date: '2027-01-15', time: '', title: 'Tushlik', place: '', note: '', done: false, cost: 15, kind: 'ovqat' },
      ],
    };
    const c = tripCost(trip, city('istanbul'), 'TAS')!;
    expect(line(c, 'flight')).toEqual({ key: 'flight', usd: 600, estimate: false });
    expect(line(c, 'sights').usd).toBe(40); // ovqat "Ovqat" qatorida hisoblangan
  });

  it('xonalar: har 2 kishiga bitta, qo‘lda tanlansa — o‘sha', () => {
    expect(roomsOf({ travelers: 3 })).toBe(2);
    expect(roomsOf({ travelers: 3, rooms: 3 })).toBe(3);
    const c = tripCost({ ...base, travelers: 3 }, city('istanbul'), 'TAS')!;
    expect(line(c, 'hotel').usd).toBe(95 * 4 * 2);
  });

  it('Umra: Madina va Makka mehmonxonalari alohida, poyezd, viza', () => {
    const trip: Trip = {
      ...base,
      destination: 'Makka',
      stops: [
        { city: 'makka', region: 1, nights: 2 },
        { city: 'makka', region: 0, nights: 2 },
      ],
    };
    const c = tripCost(trip, city('makka'), 'TAS')!;
    expect(line(c, 'hotel').usd).toBe(110 * 2 + 160 * 2);
    expect(line(c, 'docs').usd).toBe(130 * 2); // sug'urta viza ichida
    expect(line(c, 'transport').usd).toBe(5 * 2 * 2 + 6 * 3 * 2 + 25 + 60 + 60 * 2);
  });

  it('O‘zbekiston ichida viza/sug‘urta yo‘q; bazada yo‘q manzil — null', () => {
    const c = tripCost({ ...base, destination: 'Samarqand' }, city('samarqand'), 'TAS')!;
    expect(line(c, 'docs').usd).toBe(0);
    expect(tripCost(base, null)).toBeNull();
  });

  it('bajarilgan ishlar sarflanganda ham kishilar soniga ko‘paytiriladi', () => {
    const trip: Trip = {
      ...base,
      activities: [{ id: 'a', date: '2027-01-15', time: '', title: 'Muzey', place: '', note: '', done: true, cost: 20 }],
    };
    expect(budgetSummary(trip).done).toBe(40);
  });
});

describe('TripCostCard', () => {
  it('kishilar soni o‘zgaradi, aviabilet narxi kiritiladi', async () => {
    const onChange = jest.fn();
    await render(<TripCostCard trip={base} city={city('istanbul')} onChange={onChange} />);
    expect(screen.getByText('Jami (2 kishi)')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Kishilar +'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ travelers: 3 }));
    await fireEvent.press(screen.getByLabelText('Aviabilet narxini kiritish'));
    await fireEvent.changeText(screen.getByPlaceholderText('0'), '320');
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ flightPrice: 320 }));
  });
});

describe('TripForm', () => {
  it('tahrirlaganda formada yo‘q maydonlar (bosqichlar, hudud, reys narxi) o‘chib ketmaydi; kishilar soni saqlanadi', async () => {
    const onSave = jest.fn();
    const trip: Trip = {
      ...base,
      hotelArea: 'Sultanahmet',
      flightPrice: 280,
      rooms: 2,
      stops: [
        { city: 'istanbul', nights: 2 },
        { city: 'antalya', nights: 2 },
      ],
    };
    await render(<TripForm visible initial={trip} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    // Kishilar soni (yo'nalish qatorlarida ham "Kamaytirish" bor — oxirgisi kishilar)
    await fireEvent.press(screen.getAllByLabelText('Kamaytirish').at(-1)!);
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ hotelArea: 'Sultanahmet', flightPrice: 280, stops: trip.stops, travelers: 1, rooms: 1 }),
    );
  });
});

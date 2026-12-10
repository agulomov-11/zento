import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import TripForm from '../components/TripForm';
import { addStop, balanceStops, moveStop, removeStop } from '../stops';
import { Trip } from '../types';

describe("yo'nalish yordamchilari", () => {
  it('balanceStops: jami kechalar safar muddatiga teng, oxirgisi qolganini oladi', () => {
    const s = [
      { city: 'samarqand', nights: 2 },
      { city: 'buxoro', nights: 2 },
      { city: 'xiva', nights: 2 },
    ];
    expect(balanceStops(s, 6)!.map((x) => x.nights)).toEqual([2, 2, 2]);
    expect(balanceStops(s, 8)!.map((x) => x.nights)).toEqual([2, 2, 4]);
    expect(balanceStops(s, 4)!.map((x) => x.nights)).toEqual([2, 1, 1]);
    expect(balanceStops(s, 3)!.map((x) => x.nights)).toEqual([1, 1, 1]);
    expect(balanceStops(s, 2)).toBeNull();
  });

  it('addStop kechalarni teng bo‘ladi; moveStop yo‘l turini tozalaydi; removeStop kechalarni qo‘shnisiga beradi', () => {
    const two = addStop([{ city: 'samarqand', nights: 5 }], 'buxoro', 5);
    expect(two).toEqual([
      { city: 'samarqand', nights: 3 },
      { city: 'buxoro', nights: 2 },
    ]);
    const three = addStop(two, 'xiva', 5);
    expect(three.map((s) => s.nights)).toEqual([2, 2, 1]);
    const t = [
      { city: 'samarqand', nights: 2 },
      { city: 'buxoro', nights: 2, transfer: 'car' as const },
    ];
    expect(moveStop(t, 1, -1)).toEqual([
      { city: 'buxoro', nights: 2 },
      { city: 'samarqand', nights: 2 },
    ]);
    expect(moveStop(t, 0, -1)).toBe(t);
    expect(removeStop(three, 1)).toEqual([
      { city: 'samarqand', nights: 2 },
      { city: 'xiva', nights: 3 },
    ]);
    expect(removeStop(three, 2).map((s) => s.nights)).toEqual([2, 3]);
  });
});

const trip: Trip = {
  id: 't',
  name: 'Samarqand',
  destination: 'Samarqand',
  startDate: '2027-04-01',
  endDate: '2027-04-07',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
  flightPrice: 120,
};

describe('TripForm: bir nechta shahar', () => {
  it('shahar qo‘shiladi, tartibi o‘zgaradi, saqlanganda bosqichlar va manzil yoziladi', async () => {
    const onSave = jest.fn();
    await render(<TripForm visible initial={trip} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getByText("Bir nechta shahar: yana shahar qo'shish"));
    await fireEvent.press(screen.getByText(/Buxoro/));
    expect(screen.getByText("Yo'nalish")).toBeTruthy();
    // Samarqand → Buxoro: bazadagi poyezd ko'rinadi
    expect(screen.getByText(/Afrosiyob/)).toBeTruthy();
    await fireEvent.press(screen.getByText("Yana shahar qo'shish"));
    await fireEvent.press(screen.getByText(/Xiva/));
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenLastCalledWith(
      expect.objectContaining({
        destination: 'Samarqand',
        // Endi Xivadan qaytiladi — eski (Samarqanddan qaytish) reys narxi tozalanadi
        flightPrice: undefined,
        stops: [
          { city: 'samarqand', nights: 2 },
          { city: 'buxoro', nights: 2 },
          { city: 'xiva', nights: 2 },
        ],
      }),
    );
    // Buxoroni boshiga: birinchi shahar o'zgardi
    await fireEvent.press(screen.getAllByLabelText('Yuqoriga')[1]);
    await fireEvent.press(screen.getByText('Saqlash'));
    const saved = onSave.mock.calls.at(-1)![0] as Trip;
    expect(saved.destination).toBe('Buxoro');
    expect(saved.stops?.map((s) => s.city)).toEqual(['buxoro', 'samarqand', 'xiva']);
    expect(saved.flightPrice).toBeUndefined();
  });

  it('shaharlar olib tashlansa — yana bitta shahar, bosqichlarsiz', async () => {
    const onSave = jest.fn();
    const multi = {
      ...trip,
      stops: [
        { city: 'samarqand', nights: 3, hotelArea: 'Registon' },
        { city: 'buxoro', nights: 3 },
      ],
    };
    await render(<TripForm visible initial={multi} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getAllByLabelText('Olib tashlash')[1]);
    // Nom va manzil maydonlari
    expect(screen.getAllByDisplayValue('Samarqand')).toHaveLength(2);
    await fireEvent.press(screen.getByText('Saqlash'));
    // Qaytish endi Buxorodan emas, Samarqanddan — reys narxi qayta hisoblanadi
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ stops: undefined, hotelArea: 'Registon', flightPrice: undefined }));
  });
});

describe('TripForm: necha kun yetadi', () => {
  it('bitta shaharga maslahat, ko‘p shaharda kunlarni o‘zi bo‘lish', async () => {
    const onSave = jest.fn();
    const short = { ...trip, destination: 'Istanbul', name: 'Istanbul', endDate: '2027-04-02' };
    await render(<TripForm visible initial={short} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    expect(screen.getByTestId('days-needed').props.children.join('')).toMatch(/Necha kun yetadi: kamida \d, qulay \d kun — shoshilinch/);
    await render(
      <TripForm visible initial={{ ...short, endDate: '2027-04-09' }} defaultCurrency="USD" onClose={() => {}} onSave={onSave} />,
    );
    await fireEvent.press(screen.getByText("Bir nechta shahar: yana shahar qo'shish"));
    await fireEvent.press(screen.getByText(/Xiva/));
    // Qo'shilganda kunlar ehtiyojga qarab bo'linadi: Istanbulga ko'proq
    await fireEvent.press(screen.getByText('Saqlash'));
    const saved = onSave.mock.calls.at(-1)![0] as Trip;
    expect(saved.stops!.map((s) => s.city)).toEqual(['istanbul', 'xiva']);
    expect(saved.stops![0].nights).toBeGreaterThan(saved.stops![1].nights);
    // Qo'lda o'zgartirilsa — "o'zi bo'lish" tugmasi qaytaradi
    await fireEvent.press(screen.getAllByLabelText('Kamaytirish')[0]);
    await fireEvent.press(screen.getByText("Kunlarni shaharlarga o'zi bo'lish"));
    await fireEvent.press(screen.getByText('Saqlash'));
    expect((onSave.mock.calls.at(-1)![0] as Trip).stops).toEqual(saved.stops);
  });
});

describe('TripForm: oson boshlash', () => {
  it('namuna bosilsa yo‘nalish to‘ladi va reja darhol tuziladi', async () => {
    const onSave = jest.fn();
    await render(<TripForm visible defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getByText(/Turkiya · Istanbul \+ Antalya/));
    expect(screen.getByText("Yo'nalish")).toBeTruthy();
    await fireEvent.press(screen.getByText("Sayohat qo'shish"));
    const saved = onSave.mock.calls.at(-1)![0] as Trip;
    expect(saved.name).toBe('Turkiya');
    expect(saved.stops?.map((s) => [s.city, s.nights])).toEqual([
      ['istanbul', 4],
      ['antalya', 3],
    ]);
    expect(saved.activities.length).toBeGreaterThan(3);
  });

  it('belgini olib tashlansa — bo‘sh reja', async () => {
    const onSave = jest.fn();
    await render(<TripForm visible defaultCurrency="USD" onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getByText(/Dubay · 5 kun/));
    await fireEvent.press(screen.getByText('Rejani darhol tuzish'));
    await fireEvent.press(screen.getByText("Sayohat qo'shish"));
    expect((onSave.mock.calls.at(-1)![0] as Trip).activities).toEqual([]);
  });
});

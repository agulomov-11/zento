import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import PlanTab from '../screens/trip/PlanTab';
import { Trip } from '../types';

const city = CITIES.find((c) => c.id === 'istanbul') as City;
const trip: Trip = {
  id: 'p1',
  name: 'Istanbul',
  destination: 'Istanbul',
  startDate: '2027-01-14',
  endDate: '2027-01-16',
  budget: 0,
  currency: 'USD',
  activities: [],
  expenses: [],
  packing: [],
  createdAt: 0,
};
const days = ['2027-01-14', '2027-01-15', '2027-01-16'];

const renderTab = (day: string, t = trip) => {
  const onChange = jest.fn();
  const onSelectDay = jest.fn();
  return render(
    <PlanTab trip={t} city={city} day={day} dayActivities={[]} onChange={onChange} onSelectDay={onSelectDay} days={days} />,
  ).then(() => ({ onChange, onSelectDay }));
};

describe('PlanTab', () => {
  it('kun rejasi qo‘shilgach — keyingi kunga o‘tadi', async () => {
    const { onChange, onSelectDay } = await renderTab('2027-01-14');
    await fireEvent.press(screen.getByText(/Rejaga qo'shish \(\d+\)/));
    expect(onChange).toHaveBeenCalled();
    expect(onSelectDay).toHaveBeenCalledWith('2027-01-15');
  });

  it('oxirgi kunda — joyida qoladi', async () => {
    const { onSelectDay } = await renderTab('2027-01-16');
    await fireEvent.press(screen.getByText(/Rejaga qo'shish \(\d+\)/));
    expect(onSelectDay).not.toHaveBeenCalled();
  });

  it('butun reja tuzilgan bo‘lsa — katta tugma o‘rniga ixcham «qayta tuzish»', async () => {
    const planned = {
      ...trip,
      activities: [
        { id: 'a', date: '2027-01-14', time: '09:15', title: 'Ayasofya', place: '', note: '', done: false, placeId: 'ist-ayasofya' },
      ],
    };
    await renderTab('2027-01-15', planned);
    expect(screen.queryByText('Butun sayohatga reja tuzish')).toBeNull();
    expect(screen.getByText('Butun rejani qayta tuzish')).toBeTruthy();
  });

  it('vaqt belgisi bosilsa — soat oynasi: vaqt va kun o‘zgaradi', async () => {
    const a = { id: 'a', date: '2027-01-14', time: '09:15', title: 'Ayasofya', place: '', note: '', done: false, placeId: 'ist-ayasofya' };
    const onChange = jest.fn();
    await render(
      <PlanTab trip={{ ...trip, activities: [a] }} city={city} day="2027-01-14" dayActivities={[a]} onChange={onChange} days={days} />,
    );
    await fireEvent.press(screen.getByLabelText("Vaqtni o'zgartirish: 09:15"));
    await fireEvent.press(screen.getByLabelText('Klaviatura'));
    await fireEvent.changeText(screen.getByLabelText('Soat'), '16');
    await fireEvent.press(screen.getByLabelText('Keyingi kun'));
    await fireEvent.press(screen.getByText('OK'));
    const next = onChange.mock.calls[0][0] as Trip;
    expect(next.activities[0]).toMatchObject({ time: '16:15', date: '2027-01-15' });
  });

  it('ovqat joyi tanlanganda ro‘yxat tartibi o‘zgarmaydi (tanlangani boshiga sakramaydi)', async () => {
    await renderTab('2027-01-15');
    const meals = ['Sultanahmet Köftecisi', "Eminönü'da baliq-non", 'Şehzade Erzurum Cağ Kebabı', 'Çiya Sofrası'];
    const order = () => {
      const json = JSON.stringify(screen.toJSON());
      return meals.map((m) => json.indexOf(JSON.stringify(m))).filter((i) => i >= 0);
    };
    const before = order();
    expect(before.length).toBeGreaterThan(2);
    await fireEvent.press(screen.getAllByText('Çiya Sofrası')[0]);
    const after = order();
    expect(after).toEqual([...after].sort((a, b) => a - b));
    expect(after.length).toBe(before.length);
  });
});

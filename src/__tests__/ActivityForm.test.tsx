import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import ActivityForm from '../components/ActivityForm';
import { Activity } from '../types';

describe('ActivityForm', () => {
  it('rejadagi joy tahrirlansa — bazadagi joyga bog‘lanish (rasm, tavsif, narx) saqlanadi', async () => {
    const onSave = jest.fn();
    const a: Activity = {
      id: 'a1',
      date: '2027-01-14',
      time: '09:15',
      title: 'Ayasofya',
      place: 'Eski shahar',
      note: '',
      done: false,
      placeId: 'ist-ayasofya',
      kind: 'tarix',
      cost: 25,
    };
    await render(<ActivityForm visible date="2027-01-14" initial={a} onClose={() => {}} onSave={onSave} />);
    await fireEvent.press(screen.getByLabelText('Vaqt'));
    await fireEvent.press(screen.getByLabelText('Klaviatura'));
    await fireEvent.changeText(screen.getByDisplayValue('09'), '10');
    await fireEvent.changeText(screen.getByDisplayValue('15'), '00');
    await fireEvent.press(screen.getByText('OK'));
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenCalledWith({ ...a, time: '10:00' });
  });

  it('soat oynasida keyingi kun tanlansa — reja o‘sha kunga ko‘chadi', async () => {
    const onSave = jest.fn();
    const days = ['2027-01-14', '2027-01-15', '2027-01-16'];
    await render(<ActivityForm visible date="2027-01-14" days={days} onClose={() => {}} onSave={onSave} />);
    await fireEvent.changeText(screen.getByPlaceholderText('Registon maydoniga sayr'), 'Bozor');
    await fireEvent.press(screen.getByLabelText('Vaqt'));
    await fireEvent.press(screen.getByLabelText('Keyingi kun'));
    await fireEvent.press(screen.getByText('OK'));
    expect(screen.getByText(/kuniga ko'chiriladi/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Saqlash'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ date: '2027-01-15', time: '12:00', title: 'Bozor' }));
  });
});

import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import FlightTimes from '../components/FlightTimes';
import { dialValue, parseTime } from '../components/TimePicker';

describe('soat oynasi hisoblari', () => {
  it('parseTime', () => {
    expect(parseTime('9:07')).toEqual([9, 7]);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('')).toBeNull();
  });

  it('siferblat: tashqi halqa 0–11, ichki 12–23, daqiqa 0–59', () => {
    const size = 272;
    const c = size / 2;
    expect(dialValue(c, 4, size, 'hour')).toBe(0); // tepada, chetda
    expect(dialValue(c, 60, size, 'hour')).toBe(12); // tepada, ichkarida
    expect(dialValue(size - 4, c, size, 'hour')).toBe(3);
    expect(dialValue(c + 60, c, size, 'hour')).toBe(15);
    expect(dialValue(c, size - 4, size, 'hour')).toBe(6);
    expect(dialValue(4, c, size, 'minute')).toBe(45);
    expect(dialValue(size - 4, c, size, 'minute')).toBe(15);
  });
});

describe('FlightTimes', () => {
  const setup = async (arrival = '') => {
    const onArrival = jest.fn<(v: string) => void>();
    const onDeparture = jest.fn<(v: string) => void>();
    await render(
      <FlightTimes
        arrival={arrival}
        departure=""
        onArrival={onArrival}
        onDeparture={onDeparture}
        arrivalLabel="Kelish"
        departureLabel="Ketish"
        arrivalDate="2027-01-14"
        departureDate="2027-01-16"
      />,
    );
    return { onArrival, onDeparture };
  };

  it('siferblatga tegmasdan OK — ko‘rinib turgan 12:00 qabul qilinadi', async () => {
    const { onArrival, onDeparture } = await setup();
    await fireEvent.press(screen.getByLabelText('Kelish'));
    await fireEvent.press(screen.getByText('OK'));
    expect(onArrival).toHaveBeenCalledWith('12:00');
    expect(onDeparture).not.toHaveBeenCalled();
  });

  it('tepadagi ro‘yxatdan ketishga o‘tib, klaviatura bilan yoziladi', async () => {
    const { onArrival, onDeparture } = await setup('08:40');
    await fireEvent.press(screen.getByLabelText('Kelish'));
    expect(screen.getByText('08')).toBeTruthy();
    await fireEvent.press(screen.getByText('Yetib kelish'));
    await fireEvent.press(screen.getByText('Uchib ketish'));
    await fireEvent.press(screen.getByLabelText('Klaviatura'));
    await fireEvent.changeText(screen.getByLabelText('Soat'), '19');
    await fireEvent.changeText(screen.getByLabelText('Daqiqa'), '54');
    await fireEvent.press(screen.getByText('OK'));
    expect(onDeparture).toHaveBeenCalledWith('19:54');
    expect(onArrival).not.toHaveBeenCalled();
  });

  it('siferblat tugmalari bilan soat va daqiqa o‘zgaradi', async () => {
    const { onArrival } = await setup('08:40');
    await fireEvent.press(screen.getByLabelText('Kelish'));
    const dial = screen.getByRole('adjustable');
    await fireEvent(dial, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    await fireEvent.press(screen.getByLabelText('Daqiqa'));
    await fireEvent(screen.getByRole('adjustable'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    await fireEvent.press(screen.getByText('OK'));
    expect(onArrival).toHaveBeenCalledWith('09:39');
  });

  it("'Bilmayman' — vaqt tozalanadi", async () => {
    const { onArrival } = await setup('08:40');
    await fireEvent.press(screen.getByLabelText('Kelish'));
    await fireEvent.press(screen.getByText('Bilmayman'));
    expect(onArrival).toHaveBeenCalledWith('');
  });
});

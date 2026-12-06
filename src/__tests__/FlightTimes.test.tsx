import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import FlightTimes, { wheelIndex } from '../components/FlightTimes';

describe('wheelIndex', () => {
  it('soat va daqiqa qatori (daqiqa 5 ga yaxlitlanadi, bo‘sh — 12:00)', () => {
    expect(wheelIndex('15:35')).toEqual([15, 7]);
    expect(wheelIndex('9:07')).toEqual([9, 1]);
    expect(wheelIndex('23:58')).toEqual([23, 11]);
    expect(wheelIndex('')).toEqual([12, 0]);
  });
});

describe('FlightTimes barabani', () => {
  const setup = async (arrival = '') => {
    const onArrival = jest.fn<(v: string) => void>();
    await render(
      <FlightTimes
        arrival={arrival}
        departure=""
        onArrival={onArrival}
        onDeparture={() => {}}
        arrivalLabel="Kelish"
        departureLabel="Ketish"
      />,
    );
    return { onArrival };
  };

  it("aylantirmasdan 'Tayyor' — barabandagi 12:00 qabul qilinadi", async () => {
    const { onArrival } = await setup();
    await fireEvent.press(screen.getByLabelText('Kelish'));
    await fireEvent.press(screen.getByText('Tayyor'));
    expect(onArrival).toHaveBeenCalledWith('12:00');
  });

  it('raqam bosilsa yoki baraban burilsa — vaqt darhol yoziladi', async () => {
    const { onArrival } = await setup('08:40');
    await fireEvent.press(screen.getByLabelText('Kelish'));
    await fireEvent.press(screen.getByText('14'));
    expect(onArrival).toHaveBeenLastCalledWith('14:40');
    await fireEvent(screen.getByLabelText('Kelish: Daqiqa'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
    expect(onArrival).toHaveBeenLastCalledWith('08:35');
  });
});

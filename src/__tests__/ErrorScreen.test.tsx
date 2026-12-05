import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import ErrorScreen from '../components/ErrorScreen';

describe('ErrorScreen', () => {
  it("xabarni ko'rsatadi va qayta urinishni chaqiradi", async () => {
    const retry = jest.fn(async () => {});
    await render(<ErrorScreen error={new Error('test xatosi')} retry={retry} />);
    expect(screen.getByText("Nimadir noto'g'ri ketdi")).toBeTruthy();
    // Ishlab chiqish rejimida xato matni ham ko'rinadi
    expect(screen.getByText('test xatosi')).toBeTruthy();
    await fireEvent.press(screen.getByText('Qayta urinish'));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

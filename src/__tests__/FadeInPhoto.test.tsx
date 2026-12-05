import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Animated, View } from 'react-native';
import FadeInPhoto from '../components/FadeInPhoto';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('FadeInPhoto', () => {
  it("bir rasm ikki joyda bo'lsa, ikkala nusxa ham yuklangach ko'rinadi", async () => {
    // Testda animatsiya darrov oxiriga yetadi (native driver testda ishlamaydi)
    jest.spyOn(Animated, 'timing').mockImplementation(
      (value, config) =>
        ({
          start: (done?: (result: { finished: boolean }) => void) => {
            (value as Animated.Value).setValue(config.toValue as number);
            done?.({ finished: true });
          },
          stop: () => {},
          reset: () => {},
        }) as Animated.CompositeAnimation,
    );
    // Karusel aylanishi uchun bir shahar kartochkasi ikki marta chiziladi
    await render(
      <View>
        <FadeInPhoto source={{ uri: 'https://example.com/a.webp' }} photoKey="test:twin" testID="photo" />
        <FadeInPhoto source={{ uri: 'https://example.com/a.webp' }} photoKey="test:twin" testID="photo" />
      </View>,
    );
    const imgs = screen.getAllByTestId('photo');
    for (const img of imgs) expect(img).toHaveStyle({ opacity: 0 });
    await fireEvent(imgs[0], 'load');
    await fireEvent(imgs[1], 'load');
    for (const img of screen.getAllByTestId('photo')) expect(img).toHaveStyle({ opacity: 1 });
  });
});

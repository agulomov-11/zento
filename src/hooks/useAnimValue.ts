import { useState } from 'react';
import { Animated } from 'react-native';

/**
 * Komponent umri davomida bitta `Animated.Value`.
 * `useRef(new Animated.Value(x)).current` o'rniga: render paytida ref o'qilmaydi
 * (React Compiler qoidasi) va qiymat har renderda qayta yaratilmaydi.
 * RN'ning `useAnimatedValue` hook'i react-native-web'da yo'q, shuning uchun o'zimizniki.
 */
export function useAnimValue(initial: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(initial));
  return value;
}

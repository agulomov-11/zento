import React, { createContext, RefObject, useCallback, useContext, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';

type Scrollable = {
  scrollTo?: (o: { y: number; animated: boolean }) => void;
  scrollToOffset?: (o: { offset: number; animated: boolean }) => void;
};

/** Sahifa har ochilganda (tab almashganda) o'sadigan son */
const FocusTick = createContext(0);

/** Tab sahifasini o'rab oladi: sahifaga qaytilganda ichidagi ro'yxat boshiga qaytadi */
export function FocusTop({ children }: { children: React.ReactNode }) {
  const [tick, setTick] = useState(0);
  useFocusEffect(useCallback(() => setTick((n) => n + 1), []));
  return <FocusTick.Provider value={tick}>{children}</FocusTick.Provider>;
}

/**
 * Ro'yxatni boshiga qaytaradi: sahifa ochilganda va `key` o'zgarganda (masalan, boshqa kun tanlanganda).
 * Pastda qolib ketib, yangi kunning o'rtasidan boshlab o'qish bo'lmasin.
 */
export function useScrollTop(ref: RefObject<Scrollable | null>, key?: unknown) {
  const tick = useContext(FocusTick);
  useEffect(() => {
    const r = ref.current;
    if (r?.scrollToOffset) r.scrollToOffset({ offset: 0, animated: false });
    else r?.scrollTo?.({ y: 0, animated: false });
  }, [ref, tick, key]);
}

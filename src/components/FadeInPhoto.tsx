import React, { useEffect, useState } from 'react';
import { Animated, ImageSourcePropType, StyleSheet, View } from 'react-native';
import { useAnimValue } from '../hooks/useAnimValue';

/** Shu ochilishda to'liq yuklangan rasmlar — qayta ko'rsatilganda xira fon va animatsiyasiz darrov chiqadi */
const loadedPhotos = new Set<string>();

/**
 * Rasm to'liq yuklanguncha ko'rinmaydi (sekin internetda bo'lak-bo'lak chizilgani ko'rinmasin),
 * o'rnida xira fon turadi; yuklangach silliq paydo bo'ladi.
 */
export default function FadeInPhoto({
  source,
  photoKey,
  onLoad,
  onFail,
  tone = 'dark',
  testID,
}: {
  source: ImageSourcePropType;
  photoKey: string;
  onLoad?: () => void;
  /** Hamma urinishlardan keyin ham yuklanmasa (internet yo'q yoki rasm to'silgan) */
  onFail?: () => void;
  /** Fon: qorong'i (ustida oq yozuv bo'lsa) yoki och (oddiy kartochkada) */
  tone?: 'dark' | 'light';
  testID?: string;
}) {
  const opacity = useAnimValue(loadedPhotos.has(photoKey) ? 1 : 0);
  // Internet uzilsa yoki server band bo'lsa — biroz kutib yana urinib ko'riladi (2 martagacha)
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!failed || attempt >= 2) return;
    const t = setTimeout(
      () => {
        setFailed(false);
        setAttempt((a) => a + 1);
      },
      2500 * (attempt + 1),
    );
    return () => clearTimeout(t);
  }, [failed, attempt]);
  const loaded = () => {
    // Har bir nusxa o'zini ko'rsatadi: bir rasm bir vaqtda ikki joyda bo'lsa (masalan, karuselning
    // aylanish uchun nusxasi), birinchisi yuklangani ikkinchisini shaffof qoldirmasligi kerak
    loadedPhotos.add(photoKey);
    Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    onLoad?.();
  };
  return (
    <>
      <View style={[StyleSheet.absoluteFill, tone === 'dark' ? st.loading : st.loadingLight]} />
      <Animated.Image
        key={attempt}
        testID={testID}
        source={source}
        style={[st.img, { opacity }]}
        resizeMode="cover"
        onLoad={loaded}
        onError={() => {
          setFailed(true);
          // Oxirgi urinish ham bo'lmadi
          if (attempt >= 2) onFail?.();
        }}
      />
    </>
  );
}

const st = StyleSheet.create({
  img: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  /** Yuklanayotgan rasm o'rnidagi xira fon (ustidagi oq yozuvlar o'qiladi) */
  loading: { backgroundColor: '#3A3A66' },
  loadingLight: { backgroundColor: '#E2E2F0' },
});

import React, { useEffect, useState } from 'react';
import { Animated, ImageSourcePropType, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { CITY_PHOTOS } from '../destinations/photos';
import { useAnimValue } from '../hooks/useAnimValue';
import { matchCity } from '../planner';

type Props = {
  /** Bazadagi shahar id'si yoki foydalanuvchi yozgan manzil */
  cityId?: string | null;
  destination?: string;
  style?: StyleProp<ViewStyle>;
  /** Pastdan qorong'ilashtirish (rasm ustidagi oq yozuv o'qilishi uchun) */
  shade?: boolean;
  children?: React.ReactNode;
  /** Rasm to'liq yuklanganda (masalan, keyingi rasmni oldindan yuklash uchun) */
  onLoad?: () => void;
};

const memo = new Map<string, string | null>();

/** Bazada yo'q shahar uchun rasmni Vikipediyadan olib, telefonda saqlab qo'yadi */
function useRemotePhoto(name: string | null): string | null {
  const key = name ? name.trim().split(',')[0].trim() : '';
  const [uri, setUri] = useState<string | null>(key ? (memo.get(key) ?? null) : null);
  useEffect(() => {
    if (!key || memo.has(key)) return;
    let alive = true;
    const storeKey = `zento.img.${key.toLowerCase()}`;
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(storeKey);
        if (cached !== null) {
          memo.set(key, cached || null);
          if (alive) setUri(cached || null);
          return;
        }
        const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(key)}`);
        const data = res.ok ? await res.json() : null;
        const url: string = data?.type === 'standard' ? (data?.thumbnail?.source ?? '') : '';
        memo.set(key, url || null);
        await AsyncStorage.setItem(storeKey, url);
        if (alive) setUri(url || null);
      } catch {
        memo.set(key, null);
      }
    })();
    return () => {
      alive = false;
    };
  }, [key]);
  return uri;
}

/** Shu ochilishda to'liq yuklangan rasmlar — qayta ko'rsatilganda xira fon va animatsiyasiz darrov chiqadi */
const loadedPhotos = new Set<string>();

/**
 * Rasm to'liq yuklanguncha ko'rinmaydi (sekin internetda bo'lak-bo'lak chizilgani ko'rinmasin),
 * o'rnida xira fon turadi; yuklangach silliq paydo bo'ladi.
 */
function FadeInPhoto({ source, photoKey, onLoad }: { source: ImageSourcePropType; photoKey: string; onLoad?: () => void }) {
  const opacity = useAnimValue(loadedPhotos.has(photoKey) ? 1 : 0);
  const loaded = () => {
    if (!loadedPhotos.has(photoKey)) {
      loadedPhotos.add(photoKey);
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }
    onLoad?.();
  };
  return (
    <>
      <View style={[StyleSheet.absoluteFill, st.loading]} />
      <Animated.Image source={source} style={[st.img, { opacity }]} resizeMode="cover" onLoad={loaded} />
    </>
  );
}

/** Shahar rasmi: bazadagi rasm → Vikipediya rasmi → Qutb shafag'i foni */
export default function CityImage({ cityId, destination, style, shade, children, onLoad }: Props) {
  const id = cityId ?? (destination ? matchCity(destination)?.id : undefined);
  const local = id ? CITY_PHOTOS[id] : undefined;
  const remote = useRemotePhoto(!local && destination ? destination : null);
  const source = local ?? (remote ? { uri: remote } : null);
  const photoKey = local ? `city:${id}` : (remote ?? '');

  return (
    <View style={[st.wrap, style]}>
      {source ? (
        // Rasm almashsa — yangi komponent: o'z yuklanish holati bilan
        <FadeInPhoto key={photoKey} source={source} photoKey={photoKey} onLoad={onLoad} />
      ) : (
        <LinearGradient
          colors={['#141432', '#3B3B9E', '#1FB38E']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, st.center]}
        >
          <Feather name="map-pin" size={26} color="rgba(255,255,255,0.75)" />
        </LinearGradient>
      )}
      {shade && (
        <LinearGradient
          colors={['rgba(10,10,35,0)', 'rgba(10,10,35,0.15)', 'rgba(10,10,35,0.72)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
      {children}
    </View>
  );
}

const st = StyleSheet.create({
  img: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  wrap: { overflow: 'hidden', backgroundColor: '#DCDCF0' },
  /** Yuklanayotgan rasm o'rnidagi xira fon (ustidagi oq yozuvlar o'qiladi) */
  loading: { backgroundColor: '#3A3A66' },
  center: { alignItems: 'center', justifyContent: 'center' },
});

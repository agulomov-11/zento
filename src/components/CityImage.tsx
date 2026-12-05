import React, { useEffect, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import Feather from '@expo/vector-icons/Feather';
import { CITY_PHOTOS, CITY_THUMBS } from '../destinations/photos';
import { matchCity } from '../planner';
import FadeInPhoto from './FadeInPhoto';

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
  /** Kichik rasm (ro'yxatdagi mayda kvadrat uchun) */
  thumb?: boolean;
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

/** Shahar rasmi: bazadagi rasm → Vikipediya rasmi → Qutb shafag'i foni */
export default function CityImage({ cityId, destination, style, shade, children, onLoad, thumb }: Props) {
  const id = cityId ?? (destination ? matchCity(destination)?.id : undefined);
  const local = id ? (thumb && CITY_THUMBS[id]) || CITY_PHOTOS[id] : undefined;
  const remote = useRemotePhoto(!local && destination ? destination : null);
  const source = local ?? (remote ? { uri: remote } : null);
  const photoKey = local ? `${thumb ? 'thumb' : 'city'}:${id}` : (remote ?? '');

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
  wrap: { overflow: 'hidden', backgroundColor: '#DCDCF0' },
  center: { alignItems: 'center', justifyContent: 'center' },
});

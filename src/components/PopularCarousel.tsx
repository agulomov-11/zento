import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import CityImage from './CityImage';
import { City } from '../destinations/types';
import { colors } from '../theme';
import { cityName, countryName } from '../i18n/data';
import { useI18n } from '../i18n';

const PER_PAGE = 3;
const GAP = 10;

type Props = {
  cities: City[];
  onOpen: (c: City) => void;
};

/**
 * Mashhur shaharlar: ekranda 3 tadan, varaqlab o'tiladi; oxirgi sahifadan keyin yana boshiga qaytadi.
 * Cheksiz aylanish uchun boshiga oxirgi sahifa, oxiriga birinchi sahifa nusxasi qo'yiladi.
 */
function PopularCarousel({ cities, onOpen }: Props) {
  useI18n();
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const ref = useRef<ScrollViewInstance>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pages = useMemo(() => {
    const out: City[][] = [];
    for (let i = 0; i < cities.length; i += PER_PAGE) out.push(cities.slice(i, i + PER_PAGE));
    return out;
  }, [cities]);
  const n = pages.length;
  const loop = n > 1;
  const slides = loop ? [pages[n - 1], ...pages, pages[0]] : pages;

  // Birinchi haqiqiy sahifaga o'tib turamiz
  useEffect(() => {
    if (width && loop) ref.current?.scrollTo({ x: width, animated: false });
  }, [width, loop]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const settle = (x: number) => {
    if (!width) return;
    const i = Math.round(x / width);
    if (!loop) return setPage(i);
    if (i === 0) {
      ref.current?.scrollTo({ x: n * width, animated: false });
      setPage(n - 1);
    } else if (i === n + 1) {
      ref.current?.scrollTo({ x: width, animated: false });
      setPage(0);
    } else {
      setPage(i - 1);
    }
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    if (width) setPage((((Math.round(x / width) - (loop ? 1 : 0)) % n) + n) % n);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => settle(x), 140);
  };

  const goTo = (p: number) => ref.current?.scrollTo({ x: (p + (loop ? 1 : 0)) * width, animated: true });

  const card = width ? (width - GAP * (PER_PAGE - 1)) / PER_PAGE : 0;

  return (
    <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      {width > 0 && (
        <ScrollView
          ref={ref}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={32}
          contentOffset={{ x: loop ? width : 0, y: 0 }}
        >
          {slides.map((group, si) => (
            <View key={si} style={[st.page, { width }]}>
              {group.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => onOpen(c)}
                  style={({ pressed }) => [pressed && { opacity: 0.9 }]}
                  accessibilityLabel={cityName(c)}
                >
                  <CityImage cityId={c.id} style={[st.card, { width: card }]} shade>
                    <View style={st.flag}>
                      <Text style={{ fontSize: 13 }}>{c.flag}</Text>
                    </View>
                    <View>
                      <Text style={st.name} numberOfLines={2}>
                        {cityName(c)}
                      </Text>
                      <Text style={st.country} numberOfLines={1}>
                        {countryName(c)}
                      </Text>
                    </View>
                  </CityImage>
                </Pressable>
              ))}
            </View>
          ))}
        </ScrollView>
      )}
      {n > 1 && (
        <View style={st.dots}>
          {pages.map((_, i) => (
            <Pressable key={i} onPress={() => goTo(i)} hitSlop={8} accessibilityLabel={`${i + 1}-sahifa`}>
              <View style={[st.dot, i === page && st.dotOn]} />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  page: { flexDirection: 'row', gap: GAP },
  card: { height: 168, borderRadius: 22, padding: 10, justifyContent: 'space-between' },
  flag: {
    alignSelf: 'flex-end',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: '#fff', fontSize: 15, fontWeight: '800', lineHeight: 18 },
  country: { color: '#E6E6FF', fontSize: 11, marginTop: 2 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.border },
  dotOn: { width: 22, backgroundColor: colors.primary },
});

/** Bosh sahifa qayta chizilganda (masalan qidiruv oynasi ochilganda) karusel qayta chizilmaydi */
export default memo(PopularCarousel);

import React, { useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { useScrollTop } from '../hooks/useScrollTop';
import { LinearGradient } from 'expo-linear-gradient';
import { Trip } from '../types';
import { colors, shadow } from '../theme';
import { formatRange, todayISO, tripStatus } from '../utils';
import { Icon, IconButton, Pill, Sheet } from '../components/ui';
import CityImage from '../components/CityImage';
import CitySheet from '../components/CitySheet';
import { CITIES, POPULAR_CITIES } from '../destinations/data';
import PopularCarousel from '../components/PopularCarousel';
import CitySearchSheet from '../components/CitySearchSheet';
import { City } from '../destinations/types';
import { aiLeft, Settings } from '../settings';
import { tr, tk, useI18n } from '../i18n';
import { tripName } from '../i18n/data';

type Props = {
  trips: Trip[];
  settings: Settings;
  onOpenTrip: (id: string) => void;
  onNewTrip: (destination?: string) => void;
  onGoAI: () => void;
  onGoShop: () => void;
  onGoProfile: () => void;
};

/** Kun maslahatlari — bildirishnomalar oynasida ko'rsatiladi */
const TIPS = [
  tk("Muzeylarga ochilishidan 15 daqiqa oldin boring — navbat ancha qisqa bo'ladi."),
  tk("Pasport va chiptalarning nusxasini telefoningizga ham saqlab qo'ying."),
  tk('Mahalliy bozorlarda savdolashish — odatiy hol. Birinchi narxning yarmidan boshlang.'),
  tk("Uzoq yo'lda suv va powerbank albatta yoningizda bo'lsin."),
];

export default function HomeScreen({ trips, settings, onOpenTrip, onNewTrip, onGoAI, onGoShop, onGoProfile }: Props) {
  // Sahifaga qaytilganda — boshidan
  const top = useRef<ScrollViewInstance>(null);
  useScrollTop(top);
  useI18n();
  const [city, setCity] = useState<City | null>(null);
  const [bell, setBell] = useState(false);
  const [search, setSearch] = useState(false);

  /** Davom etayotgan yoki eng yaqin sayohat */
  const next = useMemo(() => {
    const today = todayISO();
    return [...trips].filter((t) => t.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  }, [trips]);

  /** Qidiruv oynasi yopilgach keyingisini ochish (iPhone'da ikki oyna bir vaqtda ochilmaydi) */
  const afterSearch = (fn: () => void) => {
    setSearch(false);
    setTimeout(fn, Platform.OS === 'ios' ? 450 : 0);
  };

  const left = aiLeft(settings);
  const name = settings.name.trim() || tr('Sayohatchi');
  const status = next ? tripStatus(next.startDate, next.endDate) : null;
  const todayCount = next ? next.activities.filter((a) => a.date === todayISO()).length : 0;

  return (
    <ScrollView ref={top} contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
      {/* Salomlashish */}
      <View style={st.header}>
        <Pressable onPress={onGoProfile} style={st.avatar} accessibilityLabel={tr('Profil')}>
          <Text style={st.avatarText}>{name[0].toUpperCase()}</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={st.welcome}>{tr('Xush kelibsiz')}</Text>
          <Text style={st.name} numberOfLines={1}>
            {name}
          </Text>
        </View>
        <IconButton name="bell" onPress={() => setBell(true)} size={48} label={tr('Bildirishnomalar')} />
      </View>

      {/* Qidiruv */}
      <View style={st.search}>
        <Pressable onPress={() => setSearch(true)} style={st.searchTap}>
          <Icon name="search" size={20} color={colors.muted} />
          <Text style={st.searchText}>{tr('Qayerga borasiz?')}</Text>
        </Pressable>
        <Pressable onPress={() => onNewTrip()} style={st.searchBtn} accessibilityLabel={tr('Yangi sayohat')}>
          <Icon name="plus" size={18} color="#fff" />
        </Pressable>
      </View>

      {/* Navbatdagi sayohat */}
      {next && status && (
        <>
          <Text style={st.section}>{status.kind === 'active' ? tr('Hozirgi sayohat') : tr('Navbatdagi sayohat')}</Text>
          <Pressable onPress={() => onOpenTrip(next.id)} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
            <CityImage destination={next.destination} style={st.nextCard} shade>
              <Pill
                text={status.label}
                icon={status.kind === 'active' ? 'navigation' : 'clock'}
                color={status.kind === 'active' ? colors.aurora : colors.rose}
                bg="rgba(255,255,255,0.94)"
              />
              <View>
                <Text style={st.nextName} numberOfLines={1}>
                  {tripName(next)}
                </Text>
                <View style={st.row}>
                  <Icon name="calendar" size={14} color="#E6E6FF" />
                  <Text style={st.nextMeta}>{formatRange(next.startDate, next.endDate)}</Text>
                </View>
                <View style={[st.row, { justifyContent: 'space-between', marginTop: 10 }]}>
                  <Text style={st.nextMeta}>
                    {status.kind === 'active'
                      ? tr('Bugun: {todayCount} ta reja', { todayCount })
                      : tr('{length} ta reja tuzilgan', { length: next.activities.length })}
                  </Text>
                  <View style={st.openBtn}>
                    <Text style={st.openText}>{tr('Ochish')}</Text>
                    <Icon name="arrow-right" size={15} color={colors.primary} />
                  </View>
                </View>
              </View>
            </CityImage>
          </Pressable>
        </>
      )}

      {/* Mashhur yo'nalishlar */}
      <View style={[st.row, { justifyContent: 'space-between', marginTop: 22, marginBottom: 12 }]}>
        <Text style={[st.section, { marginTop: 0, marginBottom: 0 }]}>{tr("Mashhur yo'nalishlar")}</Text>
        <Pressable onPress={() => setSearch(true)} hitSlop={8} style={st.row}>
          <Text style={st.all}>{tr('Barchasi · {length}', { length: CITIES.length })}</Text>
          <Icon name="chevron-right" size={16} color={colors.primary} />
        </Pressable>
      </View>
      <PopularCarousel cities={POPULAR_CITIES} onOpen={setCity} />

      {/* Zento AI */}
      <Pressable onPress={onGoAI} style={({ pressed }) => [{ marginTop: 22 }, pressed && { opacity: 0.9 }]}>
        <LinearGradient colors={['#4343B0', '#5B5BD6', '#1FB38E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.ai}>
          <View style={st.aiIcon}>
            <Icon name="message-circle" size={24} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.aiTitle}>{tr('Zento AI yordamchisi')}</Text>
            <Text style={st.aiSub}>
              {left === null ? tr('Cheksiz savollar') : tr('Bugun {left} ta bepul savol', { left })} · {tr('rejangizni birga tuzamiz')}
            </Text>
          </View>
          <Icon name="chevron-right" size={22} color="#fff" />
        </LinearGradient>
      </Pressable>

      {/* Xaridlar */}
      <Text style={st.section}>{tr('Bron va chiptalar')}</Text>
      <View style={st.shopRow}>
        {(
          [
            ['home', tr('Mehmonxona')],
            ['send', tr('Aviachipta')],
            ['tag', tr('Joy chiptalari')],
          ] as const
        ).map(([icon, label]) => (
          <Pressable key={label} onPress={onGoShop} style={({ pressed }) => [st.shopItem, pressed && { opacity: 0.8 }]}>
            <View style={st.shopIcon}>
              <Icon name={icon} size={22} color={colors.primary} />
            </View>
            <Text style={st.shopLabel}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <CitySearchSheet
        visible={search}
        onClose={() => setSearch(false)}
        onPick={(c) => afterSearch(() => setCity(c))}
        onNewTrip={(d) => afterSearch(() => onNewTrip(d))}
      />
      <CitySheet
        city={city}
        onClose={() => setCity(null)}
        onPlan={(c) => {
          setCity(null);
          onNewTrip(c.name);
        }}
      />
      <Sheet visible={bell} title={tr('Bildirishnomalar')} onClose={() => setBell(false)}>
        <Text style={st.empty}>{tr("Hozircha yangi bildirishnoma yo'q.")}</Text>
        <View style={st.tip}>
          <Icon name="sun" size={18} color={colors.accent} />
          <Text style={st.tipText}>{tr(TIPS[new Date().getDate() % TIPS.length])}</Text>
        </View>
      </Sheet>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: colors.primary },
  welcome: { fontSize: 13, color: colors.muted },
  name: { fontSize: 19, fontWeight: '800', color: colors.text, marginTop: 1 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 6,
    marginTop: 20,
    ...shadow,
  },
  searchTap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  searchText: { flex: 1, fontSize: 15, color: colors.muted },
  all: { fontSize: 14, fontWeight: '700', color: colors.primary },
  searchBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 22, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nextCard: { height: 210, borderRadius: 28, padding: 16, justifyContent: 'space-between' },
  nextName: { color: '#fff', fontSize: 24, fontWeight: '800' },
  nextMeta: { color: '#E6E6FF', fontSize: 13 },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  openText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  ai: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24, padding: 16 },
  aiIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  aiSub: { color: '#E6E6FF', fontSize: 13, marginTop: 2 },
  shopRow: { flexDirection: 'row', gap: 10 },
  shopItem: { flex: 1, alignItems: 'center', gap: 8, backgroundColor: colors.card, borderRadius: 22, paddingVertical: 16, ...shadow },
  shopIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopLabel: { fontSize: 13, fontWeight: '700', color: colors.text },
  empty: { fontSize: 15, color: colors.muted, marginBottom: 14 },
  tip: { flexDirection: 'row', gap: 10, backgroundColor: colors.accentLight, borderRadius: 18, padding: 14 },
  tipText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
});

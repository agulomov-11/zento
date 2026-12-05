import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputInstance, View } from 'react-native';
import { CITIES, POPULAR, POPULAR_CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { colors, noOutline } from '../theme';
import CityImage from './CityImage';
import { Icon, Sheet } from './ui';
import { tr, useI18n } from '../i18n';
import { cityName, countryName } from '../i18n/data';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPick: (c: City) => void;
  /** Bazada yo'q shahar uchun sayohat ochish */
  onNewTrip: (destination: string) => void;
};

/** Oyna ko'tarilish animatsiyasi (ms) */
const OPEN_MS = 320;

const norm = (s: string) => s.toLowerCase().replace(/[ʻʼ'`‘’\s-]/g, '');

/** Qidiruv bo'sh bo'lsa — faqat asosiy shaharlar */
const MAIN: City[] = POPULAR_CITIES.slice(0, 3);

/** Mashhurlar oldinda, keyin qolganlari alifbo bo'yicha */
const ORDERED: City[] = [...POPULAR_CITIES, ...CITIES.filter((c) => !POPULAR.includes(c.id)).sort((a, b) => a.name.localeCompare(b.name))];

export default function CitySearchSheet({ visible, onClose, onPick, onNewTrip }: Props) {
  useI18n();
  return (
    <Sheet visible={visible} title={tr('Qayerga borasiz?')} onClose={onClose} tall>
      <SearchBody onPick={onPick} onNewTrip={onNewTrip} />
    </Sheet>
  );
}

/** Qidiruv tarkibi: Sheet har ochilganda yangidan o'rnatiladi, shuning uchun so'rov bo'sh boshlanadi */
function SearchBody({ onPick, onNewTrip }: Pick<Props, 'onPick' | 'onNewTrip'>) {
  useI18n();
  const [q, setQ] = useState('');
  const input = useRef<TextInputInstance>(null);
  // Klaviatura oyna ko'tarilib bo'lgach ochiladi: ikkalasi bir vaqtda bo'lsa, telefonda animatsiya qotadi
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), OPEN_MS);
    return () => clearTimeout(t);
  }, []);

  const list = useMemo(() => {
    const k = norm(q);
    if (!k) return MAIN;
    return ORDERED.filter(
      (c) =>
        norm(c.name).includes(k) ||
        norm(c.country).includes(k) ||
        norm(cityName(c)).includes(k) ||
        c.aliases.some((a) => norm(a).includes(k)),
    );
  }, [q]);
  const typed = q.trim();

  return (
    <>
      <View style={st.search}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput
          ref={input}
          value={q}
          onChangeText={setQ}
          placeholder={tr('Shahar yoki davlat nomi')}
          placeholderTextColor={colors.muted}
          style={[st.input, noOutline]}
          autoCorrect={false}
        />
        {q ? (
          <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityLabel={tr('Tozalash')}>
            <Icon name="x-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {!typed && (
        <Text style={st.caption}>
          {tr("Mashhur yo'nalishlar. Zento bazasida {length} ta shahar bor — nomini yozing.", { length: CITIES.length })}
        </Text>
      )}

      {list.map((c) => (
        <Pressable key={c.id} onPress={() => onPick(c)} style={({ pressed }) => [st.row, pressed && { opacity: 0.7 }]}>
          <CityImage cityId={c.id} style={st.thumb} thumb />
          <View style={{ flex: 1 }}>
            <Text style={st.name}>{cityName(c)}</Text>
            <Text style={st.country}>
              {c.flag} {countryName(c)}
            </Text>
          </View>
          {POPULAR.includes(c.id) && (
            <View style={st.badge}>
              <Text style={st.badgeText}>{tr('Mashhur')}</Text>
            </View>
          )}
          <Icon name="chevron-right" size={18} color={colors.muted} />
        </Pressable>
      ))}

      {typed.length >= 2 && list.length === 0 && (
        <Pressable onPress={() => onNewTrip(typed)} style={({ pressed }) => [st.newTrip, pressed && { opacity: 0.85 }]}>
          <View style={st.newIcon}>
            <Icon name="plus" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.newTitle}>{tr('“{typed}”ga sayohat tuzish', { typed })}</Text>
            <Text style={st.newSub}>{tr("Bu shahar hali bazada yo'q — Zento AI to'liq reja tuzib beradi (tez orada)")}</Text>
          </View>
        </Pressable>
      )}
    </>
  );
}

const st = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.bg,
    borderRadius: 999,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, color: colors.text, paddingVertical: 12 },
  caption: { fontSize: 13, color: colors.muted, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  thumb: { width: 48, height: 48, borderRadius: 14 },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
  country: { fontSize: 13, color: colors.muted, marginTop: 2 },
  badge: { backgroundColor: colors.primaryLight, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '800', color: colors.primary },
  newTrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 18,
    padding: 12,
  },
  newIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  newTitle: { fontSize: 15, fontWeight: '800', color: colors.primaryDark },
  newSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

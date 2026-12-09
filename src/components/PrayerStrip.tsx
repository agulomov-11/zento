import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { City } from '../destinations/types';
import { tr, useI18n } from '../i18n';
import { OFFICIAL_SOURCE, PRAYER_NAMES, prayerMethodName } from '../prayer';
import { colors } from '../theme';
import { TripPrayers } from '../types';
import { isUmraCity } from '../umra';
import { Icon } from './ui';

type Props = {
  prayers: TripPrayers;
  city: City;
  day: string;
};

/** Tanlangan kunning namoz vaqtlari (olti vaqt) va ular qayerdan olingani */
export default function PrayerStrip({ prayers, city, day }: Props) {
  useI18n();
  // Vaqtlar manbasi haqidagi izoh har kuni takrorlanmasin — "i" bosilganda
  const [info, setInfo] = useState(false);
  const times = prayers.days[day];
  if (!times) return null;
  const online = prayers.source === 'aladhan';
  const official = OFFICIAL_SOURCE[city.id];
  const notes = [
    online
      ? tr('Internetdan yuklangan ({method} usuli).', { method: tr(prayerMethodName(city)) })
      : tr('Taxminiy: telefonda hisoblangan ({method} usuli), internet bo‘lganda aniqlanadi.', {
          method: tr(prayerMethodName(city)),
        }),
    ...(isUmraCity(city) ? [tr('Haramda iqomat azondan 10–25 daqiqa keyin bo‘ladi.')] : []),
    ...(official ? [tr('Rasmiy taqvim — {src}.', { src: official })] : []),
  ];
  return (
    <View style={st.box} accessibilityLabel={tr('Namoz vaqtlari')}>
      <View style={st.head}>
        <Icon name="moon" size={14} color={GREEN} />
        <Text style={st.title}>{tr('Namoz vaqtlari')}</Text>
        {!online && <Text style={st.approx}>{tr('taxminiy')}</Text>}
        <Pressable
          onPress={() => setInfo((v) => !v)}
          hitSlop={10}
          style={{ marginLeft: 'auto' }}
          accessibilityRole="button"
          accessibilityLabel={tr('Vaqtlar haqida')}
        >
          <Icon name="info" size={16} color={GREEN} />
        </Pressable>
      </View>
      <View style={st.row}>
        {times.map((t, i) => (
          <View key={PRAYER_NAMES[i]} style={st.cell}>
            <Text style={[st.name, i === 1 && st.dim]} numberOfLines={1}>
              {tr(PRAYER_NAMES[i])}
            </Text>
            <Text style={[st.time, i === 1 && st.dim]}>{t}</Text>
          </View>
        ))}
      </View>
      {info && <Text style={st.note}>{notes.join(' ')}</Text>}
    </View>
  );
}

const GREEN = '#0E8A6E';

const st = StyleSheet.create({
  box: { backgroundColor: '#E2F7F0', borderRadius: 16, padding: 12, marginBottom: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  title: { fontSize: 13, fontWeight: '800', color: GREEN },
  approx: { fontSize: 11, color: colors.muted },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  cell: { flex: 1, alignItems: 'center' },
  name: { fontSize: 11, color: colors.muted, fontWeight: '600' },
  time: { fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 2 },
  dim: { opacity: 0.55 },
  note: { fontSize: 11, color: colors.muted, lineHeight: 16, marginTop: 8 },
});

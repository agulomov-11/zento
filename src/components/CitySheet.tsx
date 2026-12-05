import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { City } from '../destinations/types';
import { usePrice } from '../currency';
import { kindStyle } from '../kinds';
import { colors } from '../theme';
import CityImage from './CityImage';
import { Button, Icon, Sheet } from './ui';
import { tr, useI18n } from '../i18n';
import { areaName, cityIntro, cityName, placeName } from '../i18n/data';

type Props = {
  city: City | null;
  onClose: () => void;
  onPlan: (city: City) => void;
};

/** Mashhur yo'nalish haqida qisqacha: rasm, tavsif va albatta ko'rish kerak bo'lgan joylar */
export default function CitySheet({ city, onClose, onPlan }: Props) {
  useI18n();
  const formatUsd = usePrice();
  if (!city)
    return (
      <Sheet visible={false} title="" onClose={onClose}>
        {null}
      </Sheet>
    );
  const sights = city.places.filter((p) => p.kind !== 'ovqat');
  const food = city.places.length - sights.length;
  const top = sights.filter((p) => p.priority === 1).slice(0, 6);

  return (
    <Sheet visible title={`${city.flag} ${cityName(city)}`} onClose={onClose}>
      <CityImage cityId={city.id} style={st.hero} />
      <Text style={st.intro}>{cityIntro(city)}</Text>
      <View style={st.stats}>
        <Stat icon="map-pin" value={sights.length} label="joy" />
        <Stat icon="coffee" value={food} label="ovqatlanish" />
        <Stat icon="layers" value={city.areas.length} label="hudud" />
      </View>
      <Text style={st.section}>{tr("Albatta ko'ring")}</Text>
      {top.map((p) => (
        <View key={p.id} style={st.place}>
          <View style={[st.kind, { backgroundColor: kindStyle(p).bg }]}>
            <Icon name={kindStyle(p).icon} size={18} color={kindStyle(p).color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.placeName}>{placeName(p)}</Text>
            <Text style={st.placeMeta}>
              {areaName(p.area) || tr("Shahar bo'ylab")} · {formatUsd(p.cost)}
            </Text>
          </View>
        </View>
      ))}
      <Button title={tr('Shu yerga sayohat rejalashtirish')} onPress={() => onPlan(city)} style={{ marginTop: 16 }} />
    </Sheet>
  );
}

function Stat({ icon, value, label }: { icon: 'map-pin' | 'coffee' | 'layers'; value: number; label: string }) {
  return (
    <View style={st.stat}>
      <Icon name={icon} size={16} color={colors.primary} />
      <Text style={st.statValue}>{value}</Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { height: 190, borderRadius: 24 },
  intro: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 14 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 14 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: colors.primaryLight, borderRadius: 18, paddingVertical: 12, gap: 2 },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted },
  section: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 18, marginBottom: 6 },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  kind: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  placeName: { fontSize: 15, fontWeight: '600', color: colors.text },
  placeMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

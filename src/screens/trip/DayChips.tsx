import React, { useEffect, useRef } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme';
import { Activity } from '../../types';
import { formatDate } from '../../utils';
import { tr, useI18n } from '../../i18n';

type Props = {
  days: string[];
  selected: string;
  activities: Activity[];
  onSelect: (day: string) => void;
};

/** Sayohat kunlari: "1-kun · 5-dekabr", rejasi bor kun nuqta bilan belgilanadi */
export default function DayChips({ days, selected, activities, onSelect }: Props) {
  useI18n();
  // Tanlangan kun (masalan, rejadan keyin o'zi keyingisiga o'tganda) har doim ko'rinib tursin
  const row = useRef<ScrollViewInstance>(null);
  const xs = useRef<Record<string, number>>({});
  useEffect(() => {
    const x = xs.current[selected];
    if (x !== undefined) row.current?.scrollTo({ x: Math.max(0, x - 60), animated: true });
  }, [selected]);
  return (
    <ScrollView
      ref={row}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={st.days}
    >
      {days.map((d, i) => {
        const active = d === selected;
        const count = activities.filter((a) => a.date === d).length;
        return (
          <Pressable
            key={d}
            onPress={() => onSelect(d)}
            onLayout={(e) => {
              xs.current[d] = e.nativeEvent.layout.x;
            }}
            style={[st.dayChip, active && st.dayChipActive]}
          >
            <Text style={[st.dayNum, active && { color: '#fff' }]}>{tr('{v}-kun', { v: i + 1 })}</Text>
            <Text style={[st.dayDate, active && { color: '#DCDCFF' }]}>{formatDate(d)}</Text>
            <View style={[st.dot, count === 0 && { backgroundColor: 'transparent' }, active && count > 0 && { backgroundColor: '#fff' }]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  days: { paddingHorizontal: 12, paddingVertical: 8, gap: 6 },
  dayChip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    minWidth: 64,
  },
  dayChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayNum: { fontWeight: '700', color: colors.text, fontSize: 13 },
  dayDate: { fontSize: 11, color: colors.muted, marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginTop: 3 },
});

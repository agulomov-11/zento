import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tr, useI18n } from '../i18n';
import { colors } from '../theme';
import { Icon, IconName } from './ui';

type Props = {
  arrival: string;
  departure: string;
  onArrival: (v: string) => void;
  onDeparture: (v: string) => void;
  arrivalLabel: string;
  departureLabel: string;
};

const HOURS = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

/**
 * Uchib kelish va ketish vaqti — yozmasdan, bosib tanlanadi: maydon bosilsa soatlar to'ri ochiladi,
 * soat, keyin daqiqa bosilgach panel yopiladi.
 */
export default function FlightTimes({ arrival, departure, onArrival, onDeparture, arrivalLabel, departureLabel }: Props) {
  useI18n();
  const [open, setOpen] = useState<'arr' | 'dep' | null>(null);
  const value = open === 'arr' ? arrival : departure;
  const set = open === 'arr' ? onArrival : onDeparture;
  const [hh, mm] = value ? value.split(':') : ['', ''];

  return (
    <View style={{ marginBottom: 8 }}>
      <View style={st.row}>
        <TimeBox
          label={arrivalLabel}
          icon="log-in"
          value={arrival}
          active={open === 'arr'}
          onPress={() => setOpen(open === 'arr' ? null : 'arr')}
        />
        <TimeBox
          label={departureLabel}
          icon="log-out"
          value={departure}
          active={open === 'dep'}
          onPress={() => setOpen(open === 'dep' ? null : 'dep')}
        />
      </View>
      {open && (
        <View style={st.panel}>
          <Text style={st.panelTitle}>{tr('Soat')}</Text>
          <View style={st.grid}>
            {HOURS.map((h) => (
              <Pressable
                key={h}
                onPress={() => set(`${h}:${mm || '00'}`)}
                style={[st.cell, hh === h && st.cellOn]}
                accessibilityRole="button"
                accessibilityLabel={`${h}:00`}
              >
                <Text style={[st.cellText, hh === h && st.cellTextOn]}>{h}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={st.panelTitle}>{tr('Daqiqa')}</Text>
          <View style={st.minutes}>
            {MINUTES.map((m) => (
              <Pressable
                key={m}
                disabled={!hh}
                onPress={() => {
                  set(`${hh}:${m}`);
                  setOpen(null);
                }}
                style={[st.min, mm === m && !!hh && st.cellOn, !hh && { opacity: 0.4 }]}
                accessibilityRole="button"
                accessibilityLabel={`:${m}`}
              >
                <Text style={[st.cellText, mm === m && !!hh && st.cellTextOn]}>:{m}</Text>
              </Pressable>
            ))}
          </View>
          <View style={st.actions}>
            <Pressable
              onPress={() => {
                set('');
                setOpen(null);
              }}
              hitSlop={8}
            >
              <Text style={st.link}>{tr('Bilmayman')}</Text>
            </Pressable>
            <Pressable onPress={() => setOpen(null)} hitSlop={8}>
              <Text style={[st.link, { fontWeight: '800' }]}>{tr('Tayyor')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

function TimeBox({
  label,
  icon,
  value,
  active,
  onPress,
}: {
  label: string;
  icon: IconName;
  value: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={st.label} numberOfLines={1}>
        {label}
      </Text>
      <Pressable onPress={onPress} style={[st.box, active && st.boxOn]} accessibilityRole="button" accessibilityLabel={label}>
        <Icon name={icon} size={18} color={value ? colors.primary : colors.muted} />
        <Text style={[st.boxText, !value && { color: '#A0AEB5' }]}>{value || tr('Tanlang')}</Text>
        <Icon name={active ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 6, fontWeight: '600' },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 13,
    backgroundColor: colors.bg,
  },
  boxOn: { borderColor: colors.primary, borderWidth: 1.5, backgroundColor: '#fff' },
  boxText: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  panel: { marginTop: 10, borderRadius: 16, backgroundColor: colors.primaryLight, padding: 12 },
  panelTitle: { fontSize: 12, fontWeight: '800', color: colors.muted, marginBottom: 6, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  cell: { width: '15%', flexGrow: 1, paddingVertical: 9, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center' },
  cellOn: { backgroundColor: colors.primary },
  cellText: { fontSize: 15, fontWeight: '700', color: colors.text },
  cellTextOn: { color: '#fff' },
  minutes: { flexDirection: 'row', gap: 6 },
  min: { flex: 1, paddingVertical: 10, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  link: { fontSize: 14, color: colors.primary, fontWeight: '600' },
});

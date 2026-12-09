import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tr, useI18n } from '../i18n';
import { colors } from '../theme';
import TimePicker from './TimePicker';
import { Icon, IconName } from './ui';

type Props = {
  arrival: string;
  departure: string;
  onArrival: (v: string) => void;
  onDeparture: (v: string) => void;
  arrivalLabel: string;
  departureLabel: string;
  /** Birinchi va oxirgi kun (oynada ko'rsatiladi) */
  arrivalDate?: string;
  departureDate?: string;
};

/**
 * Uchib kelish va ketish vaqti: maydon bosilsa soat oynasi ochiladi (siferblat yoki klaviatura).
 * Oynaning tepasidagi ro'yxatdan kelish/ketish almashtiriladi — ikkalasi bitta oynada.
 */
export default function FlightTimes({
  arrival,
  departure,
  onArrival,
  onDeparture,
  arrivalLabel,
  departureLabel,
  arrivalDate,
  departureDate,
}: Props) {
  useI18n();
  const [open, setOpen] = useState<'arr' | 'dep' | null>(null);

  return (
    <View style={{ marginBottom: 8 }}>
      <View style={st.row}>
        <TimeBox label={arrivalLabel} icon="log-in" value={arrival} active={open === 'arr'} onPress={() => setOpen('arr')} />
        <TimeBox label={departureLabel} icon="log-out" value={departure} active={open === 'dep'} onPress={() => setOpen('dep')} />
      </View>
      <TimePicker
        visible={!!open}
        onClose={() => setOpen(null)}
        initialKey={open ?? 'arr'}
        targets={[
          { key: 'arr', label: tr('Yetib kelish'), value: arrival, date: arrivalDate },
          { key: 'dep', label: tr('Uchib ketish'), value: departure, date: departureDate },
        ]}
        clearLabel={tr('Bilmayman')}
        onConfirm={(v) => {
          if (v.arr !== arrival) onArrival(v.arr);
          if (v.dep !== departure) onDeparture(v.dep);
          setOpen(null);
        }}
      />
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
        <Icon name="clock" size={16} color={colors.muted} />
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
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CityImage from '../../components/CityImage';
import { IconButton } from '../../components/ui';
import { confirm } from '../../confirm';
import { colors } from '../../theme';
import { Trip } from '../../types';
import { formatRange, tripStatus } from '../../utils';
import { tr, useI18n } from '../../i18n';
import { tripName } from '../../i18n/data';

type Props = {
  trip: Trip;
  dayCount: number;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/**
 * Ixcham sarlavha: orqaga, shahar rasmi (kichik), nom, sanalar va holat, tahrirlash/o'chirish.
 * Katta rasm sayohatlar ro'yxatida; bu yerda joy kunlik rejaga qoladi.
 */
export default function TripHero({ trip, dayCount, onBack, onEdit, onDelete }: Props) {
  useI18n();
  const status = tripStatus(trip.startDate, trip.endDate);
  const color = status.kind === 'active' ? colors.aurora : status.kind === 'upcoming' ? colors.rose : colors.muted;
  return (
    <View style={st.bar}>
      <IconButton name="arrow-left" onPress={onBack} label={tr('Orqaga')} size={38} />
      <CityImage destination={trip.destination} style={st.thumb} thumb />
      <View style={{ flex: 1 }}>
        <Text style={st.title} numberOfLines={1}>
          {tripName(trip)}
        </Text>
        <Text style={st.sub} numberOfLines={1}>
          {/* Safar davom etayotgan bo'lsa — holati (sanalar kun tugmalarida ko'rinadi), aks holda sanalar */}
          {status.kind !== 'active' &&
            `${tr('{range} · {dayCount} kun', { range: formatRange(trip.startDate, trip.endDate), dayCount })} · `}
          <Text style={{ color, fontWeight: '700' }}>{status.label}</Text>
        </Text>
      </View>
      <IconButton name="edit-2" onPress={onEdit} label={tr('Tahrirlash')} size={38} />
      <IconButton
        name="trash-2"
        color={colors.danger}
        size={38}
        label={tr("O'chirish")}
        onPress={() =>
          confirm(tr("Sayohatni o'chirish"), tr("“{name}” va undagi barcha ma'lumotlar o'chiriladi.", { name: tripName(trip) }), onDelete)
        }
      />
    </View>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingTop: 8 },
  thumb: { width: 40, height: 40, borderRadius: 12 },
  title: { fontSize: 17, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 1 },
});

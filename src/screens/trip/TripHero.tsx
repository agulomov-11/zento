import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CityImage from '../../components/CityImage';
import { Icon, IconButton, Pill } from '../../components/ui';
import { confirm } from '../../confirm';
import { colors } from '../../theme';
import { Trip } from '../../types';
import { formatRange, tripStatus } from '../../utils';
import { tr, useI18n } from '../../i18n';
import { destinationName, tripName } from '../../i18n/data';

type Props = {
  trip: Trip;
  dayCount: number;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/** Sarlavha: shahar rasmi ustida nom, holat, sanalar va amal tugmalari */
export default function TripHero({ trip, dayCount, onBack, onEdit, onDelete }: Props) {
  useI18n();
  const status = tripStatus(trip.startDate, trip.endDate);
  return (
    <CityImage destination={trip.destination} style={st.hero} shade>
      <View style={st.headerRow}>
        <IconButton name="arrow-left" onPress={onBack} bg="rgba(255,255,255,0.92)" label={tr('Orqaga')} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <IconButton name="edit-2" onPress={onEdit} bg="rgba(255,255,255,0.92)" label={tr('Tahrirlash')} />
          <IconButton
            name="trash-2"
            color={colors.danger}
            bg="rgba(255,255,255,0.92)"
            label={tr("O'chirish")}
            onPress={() =>
              confirm(
                tr("Sayohatni o'chirish"),
                tr("“{name}” va undagi barcha ma'lumotlar o'chiriladi.", { name: tripName(trip) }),
                onDelete,
              )
            }
          />
        </View>
      </View>
      <View style={st.heroText}>
        <Pill
          text={status.label}
          icon={status.kind === 'active' ? 'navigation' : status.kind === 'upcoming' ? 'clock' : 'check-circle'}
          color={status.kind === 'active' ? colors.aurora : status.kind === 'upcoming' ? colors.rose : colors.muted}
          bg="rgba(255,255,255,0.94)"
        />
        <Text style={st.title} numberOfLines={2}>
          {tripName(trip)}
        </Text>
        <View style={st.heroMeta}>
          <Icon name="map-pin" size={14} color="#E6E6FF" />
          <Text style={st.sub} numberOfLines={1}>
            {destinationName(trip.destination)}
          </Text>
          <Icon name="calendar" size={14} color="#E6E6FF" />
          <Text style={st.sub}>{tr('{range} · {dayCount} kun', { range: formatRange(trip.startDate, trip.endDate), dayCount })}</Text>
        </View>
      </View>
    </CityImage>
  );
}

const st = StyleSheet.create({
  hero: { height: 210, marginHorizontal: 12, marginTop: 8, borderRadius: 28, padding: 14, justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroText: { gap: 6 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  title: { color: '#fff', fontSize: 26, fontWeight: '800' },
  sub: { color: '#E6E6FF', fontSize: 13, marginRight: 8 },
});

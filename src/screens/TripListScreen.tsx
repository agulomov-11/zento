import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useScrollTop } from '../hooks/useScrollTop';
import { Trip } from '../types';
import { colors, shadow } from '../theme';
import { formatMoney, formatRange, tripDays, tripStatus } from '../utils';
import { Empty, Icon, IconButton, Pill } from '../components/ui';
import CityImage from '../components/CityImage';
import { tr, tk, useI18n } from '../i18n';
import { destinationName } from '../i18n/data';

type Props = {
  trips: Trip[];
  onOpen: (id: string) => void;
  onAdd: () => void;
};

type Filter = 'all' | 'upcoming' | 'active' | 'past';
const FILTERS: [Filter, string][] = [
  ['all', tk('Hammasi')],
  ['upcoming', tk('Kutilmoqda')],
  ['active', tk('Hozirgi')],
  ['past', tk("O'tgan")],
];

const STATUS_STYLE = {
  upcoming: { color: colors.rose, bg: colors.roseLight, icon: 'clock' },
  active: { color: colors.aurora, bg: colors.auroraLight, icon: 'navigation' },
  past: { color: colors.muted, bg: '#EFEFF5', icon: 'check-circle' },
} as const;

export default function TripListScreen({ trips, onOpen, onAdd }: Props) {
  // Sahifaga qaytilganda — boshidan
  const top = useRef<FlatList<Trip>>(null);
  useScrollTop(top);
  useI18n();
  const [filter, setFilter] = useState<Filter>('all');

  const sorted = useMemo(() => {
    const order = { active: 0, upcoming: 1, past: 2 } as const;
    return [...trips]
      .filter((t) => filter === 'all' || tripStatus(t.startDate, t.endDate).kind === filter)
      .sort((a, b) => {
        const sa = order[tripStatus(a.startDate, a.endDate).kind];
        const sb = order[tripStatus(b.startDate, b.endDate).kind];
        if (sa !== sb) return sa - sb;
        return sa === 2 ? b.startDate.localeCompare(a.startDate) : a.startDate.localeCompare(b.startDate);
      });
  }, [trips, filter]);

  return (
    <View style={{ flex: 1 }}>
      <View style={st.header}>
        <Text style={st.title}>{tr('Sayohatlarim')}</Text>
        <IconButton name="plus" onPress={onAdd} bg={colors.primary} color="#fff" size={46} label={tr('Yangi sayohat')} />
      </View>

      <View style={st.filters}>
        {FILTERS.map(([k, label]) => {
          const active = filter === k;
          return (
            <Pressable key={k} onPress={() => setFilter(k)} style={st.filter} hitSlop={4}>
              <Text style={[st.filterText, active && st.filterActive]} numberOfLines={1}>
                {tr(label)}
              </Text>
              <View style={[st.underline, active && { backgroundColor: colors.primary }]} />
            </Pressable>
          );
        })}
      </View>

      <FlatList
        ref={top}
        data={sorted}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 20, paddingTop: 14, paddingBottom: 30, gap: 14 }}
        ListEmptyComponent={
          <Empty
            icon="🧳"
            title={filter === 'all' ? tr("Hali sayohat yo'q") : tr("Bu bo'limda sayohat yo'q")}
            hint={tr('Yuqoridagi “+” tugmasini bosib yangi sayohat rejalashtiring.')}
          />
        }
        renderItem={({ item }) => {
          const status = tripStatus(item.startDate, item.endDate);
          const ss = STATUS_STYLE[status.kind];
          const spent = item.expenses.reduce((s, e) => s + e.amount, 0);
          const days = tripDays(item.startDate, item.endDate).length;
          const done = item.activities.filter((a) => a.done).length;
          return (
            <Pressable onPress={() => onOpen(item.id)} style={({ pressed }) => [st.card, pressed && { opacity: 0.9 }]}>
              <View style={st.top}>
                <CityImage destination={item.destination} style={st.thumb} thumb />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={st.city} numberOfLines={1}>
                    {destinationName(item.destination.split(',')[0])}
                  </Text>
                  <Text style={st.dates}>{formatRange(item.startDate, item.endDate)}</Text>
                  <Pill text={status.kind === 'active' ? tr('Davom etmoqda') : status.label} color={ss.color} bg={ss.bg} icon={ss.icon} />
                </View>
              </View>
              <View style={st.bottom}>
                <View style={{ gap: 6, flex: 1 }}>
                  <View style={st.row}>
                    <Icon name="check-circle" size={15} color={colors.aurora} />
                    <Text style={st.stat} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                  <View style={st.row}>
                    <Icon name="list" size={15} color={colors.muted} />
                    <Text style={st.stat}>
                      {tr('{length} ta reja · {done} bajarildi · {days} kun', { length: item.activities.length, done, days })}
                    </Text>
                  </View>
                  {spent > 0 && (
                    <View style={st.row}>
                      <Icon name="credit-card" size={15} color={colors.muted} />
                      <Text style={st.stat}>{formatMoney(spent, item.currency)}</Text>
                    </View>
                  )}
                </View>
                <View style={st.open}>
                  <Text style={st.openText}>{tr('Ochish')}</Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  filters: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  filter: { flex: 1, alignItems: 'center', paddingTop: 6 },
  filterText: { fontSize: 14, color: colors.muted, fontWeight: '600', paddingBottom: 9 },
  filterActive: { color: colors.primary, fontWeight: '800' },
  underline: { height: 3, width: '70%', borderRadius: 2, backgroundColor: 'transparent' },
  card: { backgroundColor: colors.card, borderRadius: 26, padding: 12, ...shadow },
  top: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  thumb: { width: 96, height: 96, borderRadius: 20 },
  city: { fontSize: 22, fontWeight: '800', color: colors.text },
  dates: { fontSize: 13, color: colors.muted },
  bottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 12, paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  stat: { fontSize: 13, color: colors.text, flexShrink: 1 },
  open: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 10 },
  openText: { color: '#fff', fontWeight: '800', fontSize: 14 },
});

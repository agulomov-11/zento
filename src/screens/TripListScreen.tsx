import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Trip } from '../types';
import { colors } from '../theme';
import { formatMoney, formatRange, tripStatus } from '../utils';
import { Card, Empty, Fab, ProgressBar } from '../components/ui';

type Props = {
  trips: Trip[];
  onOpen: (id: string) => void;
  onAdd: () => void;
};

const STATUS_COLORS = { upcoming: colors.accent, active: colors.success, past: colors.muted };

export default function TripListScreen({ trips, onOpen, onAdd }: Props) {
  const sorted = useMemo(() => {
    const order = { active: 0, upcoming: 1, past: 2 } as const;
    return [...trips].sort((a, b) => {
      const sa = order[tripStatus(a.startDate, a.endDate).kind];
      const sb = order[tripStatus(b.startDate, b.endDate).kind];
      if (sa !== sb) return sa - sb;
      return sa === 2 ? b.startDate.localeCompare(a.startDate) : a.startDate.localeCompare(b.startDate);
    });
  }, [trips]);

  return (
    <View style={{ flex: 1 }}>
      <View style={st.header}>
        <Text style={st.brand}>ZENTO · TRAVEL PLANNER</Text>
        <Text style={st.hello}>Salom, sayohatchi! 👋</Text>
        <Text style={st.title}>Mening sayohatlarim</Text>
      </View>
      <FlatList
        data={sorted}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 12 }}
        ListEmptyComponent={<Empty icon="🧳" title="Hali sayohat yo'q" hint="Pastdagi “+” tugmasini bosib birinchi sayohatingizni rejalashtiring." />}
        renderItem={({ item }) => {
          const status = tripStatus(item.startDate, item.endDate);
          const spent = item.expenses.reduce((s, e) => s + e.amount, 0);
          const packed = item.packing.filter((p) => p.packed).length;
          return (
            <Pressable onPress={() => onOpen(item.id)} style={({ pressed }) => pressed && { opacity: 0.85 }}>
              <Card>
                <View style={st.row}>
                  <Text style={st.dest} numberOfLines={1}>📍 {item.destination}</Text>
                  <View style={[st.badge, { backgroundColor: STATUS_COLORS[status.kind] + '22' }]}>
                    <Text style={[st.badgeText, { color: STATUS_COLORS[status.kind] }]}>{status.label}</Text>
                  </View>
                </View>
                <Text style={st.name}>{item.name}</Text>
                <Text style={st.dates}>🗓️ {formatRange(item.startDate, item.endDate)}</Text>
                <View style={st.stats}>
                  <Text style={st.stat}>📝 {item.activities.length} reja</Text>
                  <Text style={st.stat}>🎒 {packed}/{item.packing.length}</Text>
                  <Text style={st.stat}>💰 {formatMoney(spent, item.currency)}</Text>
                </View>
                {item.budget > 0 && (
                  <View style={{ marginTop: 10 }}>
                    <ProgressBar value={spent / item.budget} color={spent > item.budget ? colors.danger : colors.primary} />
                  </View>
                )}
              </Card>
            </Pressable>
          );
        }}
      />
      <Fab onPress={onAdd} />
    </View>
  );
}

const st = StyleSheet.create({
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 22, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  brand: { color: colors.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  hello: { color: '#CDE8E7', fontSize: 15 },
  title: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  dest: { flex: 1, color: colors.primary, fontWeight: '700', fontSize: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 6 },
  dates: { color: colors.muted, marginTop: 4, fontSize: 14 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 12 },
  stat: { fontSize: 13, color: colors.text },
});

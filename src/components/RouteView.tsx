import React, { useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Activity } from '../types';
import { City } from '../destinations/types';
import { TRANSIT } from '../destinations/transit';
import { colors } from '../theme';
import { Icon } from './ui';
import { kindStyle, MODE_STYLE } from '../kinds';
import { dayRoute, directionsUrl, formatMin, Leg, placeUrl, Stop, wholeDayUrl } from '../route';
import { usePrice } from '../currency';

type Props = {
  city: City | null;
  activities: Activity[];
  onGoPlan: () => void;
};

export default function RouteView({ city, activities, onGoPlan }: Props) {
  const formatUsd = usePrice();
  const route = useMemo(() => dayRoute(city, activities), [city, activities]);
  const transit = city ? TRANSIT[city.id] : undefined;
  const [tipsOpen, setTipsOpen] = useState(false);
  const allUrl = wholeDayUrl(route.stops.map((s) => s.query));

  return (
    <View style={{ gap: 14 }}>
      {transit && (
        <View style={st.cardBox}>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={st.cardIcon}>
              <Icon name="credit-card" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.cardTitle}>{city?.name} transporti</Text>
              <Text style={st.cardText}>{transit.card}</Text>
            </View>
          </View>
          {transit.tips.length > 0 && (
            <>
              <Pressable onPress={() => setTipsOpen((v) => !v)} style={st.tipsToggle} hitSlop={6}>
                <Text style={st.tipsToggleText}>{tipsOpen ? 'Maslahatlarni yopish' : `Maslahatlar (${transit.tips.length})`}</Text>
                <Icon name={tipsOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.primary} />
              </Pressable>
              {tipsOpen &&
                transit.tips.map((t) => (
                  <View key={t} style={st.tipRow}>
                    <View style={st.tipDot} />
                    <Text style={st.tipText}>{t}</Text>
                  </View>
                ))}
            </>
          )}
        </View>
      )}

      {route.stops.length === 0 ? (
        <View style={st.empty}>
          <View style={st.emptyIcon}>
            <Icon name="map" size={26} color={colors.primary} />
          </View>
          <Text style={st.emptyTitle}>Bu kun uchun yo'nalish yo'q</Text>
          <Text style={st.emptyHint}>“Reja” bo'limida joylarni tanlang — ular orasida qanday borish shu yerda chiqadi.</Text>
          <Pressable onPress={onGoPlan} style={st.emptyBtn}>
            <Text style={st.emptyBtnText}>Rejaga o'tish</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={st.summary}>
            <Summary icon="map-pin" text={`${route.stops.length} ta joy`} />
            <Summary icon="clock" text={route.totalMin ? `~${formatMin(route.totalMin)} yo'lda` : "Yo'l vaqti —"} />
            <Summary icon="credit-card" text={route.totalCost ? `${formatUsd(route.totalCost)} transport` : 'Transport bepul'} />
          </View>

          <View style={st.timeline}>
            {route.stops.map((s, i) => (
              <React.Fragment key={s.activity.id}>
                {i > 0 && <LegRow leg={route.legs[i - 1]} from={route.stops[i - 1]} to={s} />}
                <StopRow stop={s} index={i} />
              </React.Fragment>
            ))}
          </View>

          {allUrl && route.stops.length > 1 && (
            <Pressable onPress={() => Linking.openURL(allUrl)} style={({ pressed }) => [st.allBtn, pressed && { opacity: 0.85 }]}>
              <Icon name="map" size={18} color="#fff" />
              <Text style={st.allBtnText}>Butun kunni xaritada ochish</Text>
            </Pressable>
          )}
          <Text style={st.note}>Vaqt va narxlar taxminiy (1 kishi uchun). Aniq jadvalni xaritadagi yo'nalishdan tekshiring.</Text>
        </>
      )}
    </View>
  );
}

function Summary({ icon, text }: { icon: 'map-pin' | 'clock' | 'credit-card'; text: string }) {
  return (
    <View style={st.sumItem}>
      <Icon name={icon} size={14} color={colors.primary} />
      <Text style={st.sumText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function StopRow({ stop, index }: { stop: Stop; index: number }) {
  const k = stop.place ? kindStyle(stop.place) : null;
  return (
    <View style={st.stop}>
      <View style={st.rail}>
        <View style={[st.node, { backgroundColor: k?.color ?? colors.primary }]}>
          <Text style={st.nodeText}>{index + 1}</Text>
        </View>
      </View>
      <View style={st.stopCard}>
        <View style={[st.kind, { backgroundColor: k?.bg ?? colors.primaryLight }]}>
          <Icon name={k?.icon ?? 'map-pin'} size={18} color={k?.color ?? colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.stopTitle} numberOfLines={2}>
            {stop.activity.title}
          </Text>
          <Text style={st.stopMeta} numberOfLines={1}>
            {[stop.activity.time, stop.area && stop.area !== '*' ? stop.area : stop.activity.place].filter(Boolean).join(' · ')}
          </Text>
        </View>
        <Pressable
          onPress={() => Linking.openURL(placeUrl(stop.query))}
          hitSlop={8}
          style={st.pinBtn}
          accessibilityLabel="Xaritada ko'rish"
        >
          <Icon name="external-link" size={16} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

function LegRow({ leg, from, to }: { leg: Leg; from: Stop; to: Stop }) {
  const formatUsd = usePrice();
  const m = leg.mode ? MODE_STYLE[leg.mode] : null;
  const color = m?.color ?? colors.muted;
  const info = [leg.min ? `~${formatMin(leg.min)}` : '', leg.mode && leg.min ? (leg.cost ? formatUsd(leg.cost) : 'Bepul') : '']
    .filter(Boolean)
    .join(' · ');
  return (
    <View style={st.leg}>
      <View style={st.rail}>
        <View style={[st.line, { backgroundColor: color }, leg.mode === 'piyoda' && st.lineWalk]} />
      </View>
      <View style={st.legBody}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <View style={[st.modeChip, { backgroundColor: color + '1A' }]}>
            <Icon name={m?.icon ?? 'navigation'} size={13} color={color} />
            <Text style={[st.modeText, { color }]}>{m?.label ?? "Yo'l"}</Text>
          </View>
          {info ? <Text style={st.legInfo}>{info}</Text> : null}
          {leg.approx && leg.mode && leg.min > 0 ? <Text style={st.approx}>taxminiy</Text> : null}
        </View>
        <Text style={st.legLine}>{leg.line}</Text>
        <Pressable
          onPress={() => Linking.openURL(directionsUrl(from.query, to.query, leg.mode))}
          style={({ pressed }) => [st.mapBtn, pressed && { opacity: 0.7 }]}
          hitSlop={4}
        >
          <Icon name="navigation" size={13} color={colors.primary} />
          <Text style={st.mapBtnText}>Xaritada ochish</Text>
        </Pressable>
      </View>
    </View>
  );
}

const RAIL = 30;

const st = StyleSheet.create({
  cardBox: { backgroundColor: colors.card, borderRadius: 22, padding: 14, borderWidth: 1, borderColor: colors.border },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  cardText: { fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 18 },
  tipsToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, alignSelf: 'flex-start' },
  tipsToggleText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  tipRow: { flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'flex-start' },
  tipDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginTop: 7 },
  tipText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  summary: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  sumItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.card,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sumText: { fontSize: 12, fontWeight: '700', color: colors.text },
  timeline: {},
  stop: { flexDirection: 'row', alignItems: 'center' },
  rail: { width: RAIL, alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center' },
  node: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: colors.bg },
  nodeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  stopCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },
  kind: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  stopTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  stopMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  pinBtn: { width: 34, height: 34, borderRadius: 11, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  leg: { flexDirection: 'row' },
  line: { width: 3, flex: 1, borderRadius: 2, opacity: 0.55 },
  lineWalk: { opacity: 0.3 },
  legBody: { flex: 1, paddingVertical: 12, paddingLeft: 6, gap: 5 },
  modeChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 999 },
  modeText: { fontSize: 12, fontWeight: '800' },
  legInfo: { fontSize: 12, fontWeight: '700', color: colors.text },
  approx: { fontSize: 11, color: colors.muted, fontStyle: 'italic' },
  legLine: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingVertical: 4 },
  mapBtnText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  allBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 14,
  },
  allBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 17 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 22,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  emptyHint: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19 },
  emptyBtn: { marginTop: 4, backgroundColor: colors.primaryLight, borderRadius: 999, paddingVertical: 10, paddingHorizontal: 18 },
  emptyBtnText: { color: colors.primaryDark, fontWeight: '800', fontSize: 14 },
});

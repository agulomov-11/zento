import React, { useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Icon, IconName } from '../../components/ui';
import { usePrice } from '../../currency';
import { TRANSIT } from '../../destinations/transit';
import { City } from '../../destinations/types';
import { kindStyle, MODE_STYLE } from '../../kinds';
import {
  dayAreas,
  dayFlights,
  dayFreeTime,
  dayRoute,
  DayRoute,
  directionsUrl,
  Flight,
  formatMin,
  Leg,
  placeUrl,
  Readiness,
  routeReadiness,
  Stop,
  tripMapUrl,
  wholeDayUrl,
} from '../../route';
import { colors, shadow } from '../../theme';
import { Trip } from '../../types';
import { formatDate, tripDays } from '../../utils';
import { dayCityLabel, isMultiCity, stopRanges, stopTitle, tripCities } from '../../stops';
import { searchName } from '../../links';
import { CITIES } from '../../destinations/data';
import { MODE_ICON, MODE_LABEL, Transfer, transferLink, transferOf, tripTransfers } from '../../transfers';
import { travelersOf } from '../../tripCost';
import DayChips from './DayChips';
import { tr, useI18n } from '../../i18n';
import { activityNote, activityTitle, areaName, cityName, placeDesc } from '../../i18n/data';

type Props = {
  trip: Trip;
  city: City | null;
  day: string;
  onSelectDay: (day: string) => void;
  /** Rejaga o'tish (berilgan kun tanlanadi) */
  onGoPlan: (day?: string) => void;
};

/**
 * "Yo'nalish" tabi. Hamma kunlar rejalanmaguncha — qancha kun tayyorligi.
 * Keyin — butun sayohat bir sahifada: har kun uchun vaqt chizig'i (reys, joylar,
 * ular orasidagi yo'l, bo'sh vaqt), tepada umumiy ko'rsatkichlar.
 */
export default function RouteTab({ trip, city, day, onSelectDay, onGoPlan }: Props) {
  const readiness = useMemo(() => routeReadiness(trip), [trip]);
  if (readiness.missing.length > 0) return <Locked trip={trip} readiness={readiness} onGoPlan={onGoPlan} />;
  return <Itinerary trip={trip} city={city} day={day} onSelectDay={onSelectDay} />;
}

// ───────────── Hali tayyor emas ─────────────

function Locked({ trip, readiness, onGoPlan }: { trip: Trip; readiness: Readiness; onGoPlan: (day?: string) => void }) {
  useI18n();
  const all = tripDays(trip.startDate, trip.endDate);
  const { days, ready, missing } = readiness;
  const pct = days.length ? ready.length / days.length : 0;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
      <View style={st.lock}>
        <View style={st.lockIcon}>
          <Icon name="map" size={28} color={colors.primary} />
        </View>
        <Text style={st.lockTitle}>{tr("Yo'nalish reja tayyor bo'lgach ochiladi")}</Text>
        <Text style={st.lockHint}>
          {tr('Har kuni nima qilishingizni belgilang — keyin shu yerda butun sayohat kunma-kun chiqadi: qayerga, qachon va qanday borish.')}
        </Text>
        <View style={st.progressRow}>
          <Text style={st.progressText}>{tr('{length}/{length2} kun tayyor', { length: ready.length, length2: days.length })}</Text>
          <Text style={st.progressPct}>{Math.round(pct * 100)}%</Text>
        </View>
        <View style={st.bar}>
          <View style={[st.barFill, { width: `${Math.max(4, pct * 100)}%` }]} />
        </View>
        <Text style={st.missingLabel}>{tr("Rejasi yo'q kunlar:")}</Text>
        <View style={st.missingWrap}>
          {missing.map((d) => (
            <Pressable key={d} onPress={() => onGoPlan(d)} style={({ pressed }) => [st.missingChip, pressed && { opacity: 0.8 }]}>
              <Text style={st.missingChipText}>{tr('{v}-kun · {date}', { v: all.indexOf(d) + 1, date: formatDate(d) })}</Text>
              <Icon name="chevron-right" size={14} color={colors.primaryDark} />
            </Pressable>
          ))}
        </View>
        <Pressable onPress={() => onGoPlan(missing[0])} style={({ pressed }) => [st.lockBtn, pressed && { opacity: 0.85 }]}>
          <Icon name="edit-3" size={17} color="#fff" />
          <Text style={st.lockBtnText}>{tr('Rejani davom ettirish')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

// ───────────── Butun sayohat ─────────────

type DayData = { date: string; index: number; route: DayRoute; place: string | null };

function Itinerary({ trip, city, day, onSelectDay }: { trip: Trip; city: City | null; day: string; onSelectDay: (d: string) => void }) {
  useI18n();
  const formatUsd = usePrice();
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<string, number>>({});
  const jumped = useRef(false);

  const data: DayData[] = useMemo(() => {
    const all = tripDays(trip.startDate, trip.endDate);
    return all.map((date, index) => {
      const acts = trip.activities.filter((a) => a.date === date);
      return { date, index, route: dayRoute(city, acts), place: dayCityLabel(trip, date, city) };
    });
  }, [trip, city]);
  // Ko'p shaharli safar: har shahar transporti va shaharlararo yo'llar
  const cities = useMemo(() => (city ? tripCities(trip).filter((c) => TRANSIT[c.id]) : []), [trip, city]);
  const transfers = useMemo(() => tripTransfers(trip, city), [trip, city]);

  const totals = useMemo(() => {
    let places = 0;
    let min = 0;
    let cost = 0;
    let entry = 0;
    for (const d of data) {
      places += d.route.stops.filter((s) => !s.place || s.place.kind !== 'ovqat').length;
      min += d.route.totalMin;
      cost += d.route.totalCost;
      entry += d.route.stops.reduce((s, x) => s + (x.place && x.place.kind !== 'ovqat' ? x.place.cost : 0), 0);
    }
    return { places, min, cost, entry };
  }, [data]);

  const jump = (d: string) => {
    onSelectDay(d);
    const y = offsets.current[d];
    if (y !== undefined) scroll.current?.scrollTo({ y: Math.max(0, y - 8), animated: true });
  };

  return (
    <View style={{ flex: 1 }}>
      <DayChips days={data.map((d) => d.date)} selected={day} activities={trip.activities} onSelect={jump} />
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 60 }}>
        <View style={st.pills}>
          <SumPill icon="calendar" text={tr('{n} kun', { n: data.length })} />
          <SumPill icon="map-pin" text={tr('{places} ta joy', { places: totals.places })} />
          <SumPill icon="clock" text={totals.min ? tr("~{min} yo'lda", { min: formatMin(totals.min) }) : tr("Yo'l vaqti —")} />
          <SumPill icon="credit-card" text={totals.cost ? tr('{sum} transport', { sum: formatUsd(totals.cost) }) : tr('Transport bepul')} />
          {totals.entry > 0 && <SumPill icon="tag" text={tr('{sum} kirish', { sum: formatUsd(totals.entry) })} />}
        </View>

        {isMultiCity(trip) && <TripRouteCard trip={trip} city={city} transfers={transfers} />}
        {cities.map((c) => (
          <TransitCard key={c.id} city={c} />
        ))}

        {data.map((d) => (
          <View
            key={d.date}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              offsets.current[d.date] = y;
              // Tab ochilganda tanlangan kunga o'tamiz
              if (!jumped.current && d.date === day) {
                jumped.current = true;
                if (d.index > 0) scroll.current?.scrollTo({ y: Math.max(0, y - 8), animated: false });
              }
            }}
          >
            <DaySection trip={trip} data={d} transfers={transfers} />
          </View>
        ))}
        <Text style={st.note}>{tr("Vaqt va narxlar taxminiy (1 kishi uchun). Aniq jadvalni xaritadagi yo'nalishdan tekshiring.")}</Text>
      </ScrollView>
    </View>
  );
}

function SumPill({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={st.pill}>
      <Icon name={icon} size={14} color={colors.primary} />
      <Text style={st.pillText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

/** Ko'p shaharli safar: shaharlar ketma-ketligi, kechalari va orasidagi yo'l; butun yo'nalish xaritada */
function TripRouteCard({ trip, city, transfers }: { trip: Trip; city: City | null; transfers: Transfer[] }) {
  useI18n();
  const ranges = stopRanges(trip);
  const names = ranges.map((r) => {
    const c = CITIES.find((x) => x.id === r.city);
    return c ? searchName(c) : r.city;
  });
  const url = tripMapUrl(names.filter((n, i) => n !== names[i - 1]));
  return (
    <View style={st.transit}>
      <Text style={st.transitTitle}>{tr("Safar yo'nalishi")}</Text>
      <View style={{ gap: 4, marginTop: 6 }}>
        {ranges.map((r, i) => {
          const t = transfers.find((x) => x.to === i);
          return (
            <View key={`${r.city}-${i}`}>
              {t && (
                <Text style={st.routeWay}>
                  {MODE_ICON[t.chosen.mode]} {tr(MODE_LABEL[t.chosen.mode])} · ~{formatMin(t.chosen.min)} · {formatDate(t.date)}
                </Text>
              )}
              <Text style={st.routeCity}>
                {i + 1}. {stopTitle(r, city)} · {tr('{n} kecha', { n: r.nights })}
              </Text>
            </View>
          );
        })}
      </View>
      {url && (
        <Pressable onPress={() => Linking.openURL(url)} style={({ pressed }) => [st.allBtn, pressed && { opacity: 0.85 }]}>
          <Icon name="map" size={16} color={colors.primary} />
          <Text style={st.allBtnText}>{tr("Butun yo'nalishni xaritada ochish")}</Text>
        </Pressable>
      )}
    </View>
  );
}

function TransitCard({ city }: { city: City }) {
  useI18n();
  const transit = TRANSIT[city.id];
  const [open, setOpen] = useState(false);
  if (!transit) return null;
  return (
    <View style={st.transit}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <View style={st.transitIcon}>
          <Icon name="credit-card" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.transitTitle}>{tr('{name} transporti', { name: cityName(city) })}</Text>
          <Text style={st.transitText}>{tr(transit.card)}</Text>
        </View>
      </View>
      {transit.tips.length > 0 && (
        <>
          <Pressable onPress={() => setOpen((v) => !v)} style={st.tipsToggle} hitSlop={6}>
            <Text style={st.tipsToggleText}>
              {open ? tr('Maslahatlarni yopish') : tr('Maslahatlar ({length})', { length: transit.tips.length })}
            </Text>
            <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.primary} />
          </Pressable>
          {open &&
            transit.tips.map((t) => (
              <View key={t} style={st.tipRow}>
                <View style={st.tipDot} />
                <Text style={st.tipText}>{tr(t)}</Text>
              </View>
            ))}
        </>
      )}
    </View>
  );
}

// ───────────── Bitta kun ─────────────

type Entry =
  | { type: 'flight'; flight: Flight }
  | { type: 'stop'; stop: Stop }
  | { type: 'leg'; leg: Leg; from: Stop; to: Stop }
  | { type: 'free'; from: string; to: string };

function buildEntries(trip: Trip, d: DayData): Entry[] {
  const { route, date } = d;
  const flights = dayFlights(trip, date);
  const free = dayFreeTime(trip, route, date);
  const out: Entry[] = [];
  const arrival = flights.find((f) => f.kind === 'arrival');
  if (arrival) out.push({ type: 'flight', flight: arrival });
  let freeDone = !free;
  route.stops.forEach((s, i) => {
    // Bo'sh vaqt — undan keyin boshlanadigan birinchi joydan oldin
    if (!freeDone && free && s.activity.time && s.activity.time >= free.to) {
      out.push({ type: 'free', ...free });
      freeDone = true;
    }
    if (i > 0) out.push({ type: 'leg', leg: route.legs[i - 1], from: route.stops[i - 1], to: s });
    out.push({ type: 'stop', stop: s });
  });
  if (!freeDone && free) out.push({ type: 'free', ...free });
  const departure = flights.find((f) => f.kind === 'departure');
  if (departure) out.push({ type: 'flight', flight: departure });
  return out;
}

function DaySection({ trip, data, transfers }: { trip: Trip; data: DayData; transfers: Transfer[] }) {
  useI18n();
  const formatUsd = usePrice();
  const { route, date, index } = data;
  const entries = useMemo(() => buildEntries(trip, data), [trip, data]);
  const areas = dayAreas(route);
  const allUrl = wholeDayUrl(route.stops.map((s) => s.query));
  const sights = route.stops.filter((s) => !s.place || s.place.kind !== 'ovqat').length;

  return (
    <View style={st.day}>
      <View style={st.dayHead}>
        <View style={st.dayNum}>
          <Text style={st.dayNumSmall}>{tr('KUN')}</Text>
          <Text style={st.dayNumBig}>{index + 1}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.dayDate}>{formatDate(date, true)}</Text>
          {data.place && <Text style={st.dayCity}>{data.place}</Text>}
          {areas.length > 0 && (
            <Text style={st.dayAreas} numberOfLines={2}>
              {areas.map(areaName).filter(Boolean).join(' · ')}
            </Text>
          )}
          <Text style={st.dayStats}>
            {tr('{n} ta joy', { n: sights })}
            {route.totalMin ? ` · ${tr("~{min} yo'lda", { min: formatMin(route.totalMin) })}` : ''}
            {route.totalCost ? ` · ${formatUsd(route.totalCost)}` : ''}
          </Text>
        </View>
        {allUrl && (
          <Pressable
            onPress={() => Linking.openURL(allUrl)}
            style={({ pressed }) => [st.dayMap, pressed && { opacity: 0.8 }]}
            accessibilityLabel={tr('Kunni xaritada ochish')}
          >
            <Icon name="map" size={18} color={colors.primary} />
          </Pressable>
        )}
      </View>

      {route.stops.length === 0 && entries.length === 0 ? (
        <Text style={st.dayEmpty}>{tr("Bu kunga reja yo'q — dam olish kuni.")}</Text>
      ) : (
        <View style={st.timeline}>
          {entries.map((e, i) => {
            const last = i === entries.length - 1;
            switch (e.type) {
              case 'flight':
                return <FlightRow key={`f-${e.flight.kind}`} flight={e.flight} last={last} />;
              case 'free':
                return <FreeRow key="free" from={e.from} to={e.to} last={last} />;
              case 'leg':
                return <LegRow key={`l-${e.to.activity.id}`} leg={e.leg} from={e.from} to={e.to} />;
              default:
                return e.stop.move ? (
                  <MoveRow
                    key={e.stop.activity.id}
                    stop={e.stop}
                    transfer={transferOf(transfers, e.stop.activity.placeId)}
                    people={travelersOf(trip)}
                    trip={trip}
                    last={last}
                  />
                ) : (
                  <StopRow key={e.stop.activity.id} stop={e.stop} last={last} />
                );
            }
          })}
        </View>
      )}

      {allUrl && route.stops.length > 1 && (
        <Pressable onPress={() => Linking.openURL(allUrl)} style={({ pressed }) => [st.allBtn, pressed && { opacity: 0.85 }]}>
          <Icon name="navigation" size={16} color={colors.primary} />
          <Text style={st.allBtnText}>{tr('Butun kunni xaritada ochish')}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Vaqt chizig'idagi qator: chapda vaqt, o'rtada nuqta va chiziq, o'ngda mazmun */
function Row({
  time,
  dot,
  last,
  dashed,
  children,
}: {
  time?: string;
  dot?: React.ReactNode;
  last?: boolean;
  dashed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={st.row}>
      <Text style={st.time}>{time ?? ''}</Text>
      <View style={st.rail}>
        {dot ?? null}
        {!last && <View style={[st.railLine, dashed && st.railDashed]} />}
      </View>
      <View style={[st.content, last && { paddingBottom: 2 }]}>{children}</View>
    </View>
  );
}

const duration = (h: number) => (h >= 1 ? tr('{h} soat', { h }) : tr('{min} daq', { min: Math.round(h * 60) }));

function StopRow({ stop, last }: { stop: Stop; last: boolean }) {
  const formatUsd = usePrice();
  const p = stop.place;
  const k = p ? kindStyle(p) : null;
  const color = k?.color ?? colors.primary;
  const desc = p ? placeDesc(p) : undefined;
  const meta = p
    ? [k?.label, areaName(p.area) || null, p.kind === 'ovqat' ? null : duration(p.hours), formatUsd(p.cost)]
    : [stop.activity.place || null];
  return (
    <Row time={stop.activity.time || '—'} last={last} dot={<View style={[st.dot, { backgroundColor: color }]} />}>
      <Pressable onPress={() => Linking.openURL(placeUrl(stop.query))} style={({ pressed }) => pressed && { opacity: 0.7 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
          <Text style={[st.stopTitle, stop.activity.done && st.done]} numberOfLines={2}>
            {activityTitle(stop.activity, p)}
          </Text>
          <Icon name="external-link" size={14} color={colors.muted} />
        </View>
        {desc ? (
          <Text style={st.stopDesc} numberOfLines={2}>
            {desc}
          </Text>
        ) : activityNote(stop.activity, p) ? (
          <Text style={st.stopDesc} numberOfLines={2}>
            {activityNote(stop.activity, p)}
          </Text>
        ) : null}
        <Text style={st.stopMeta} numberOfLines={1}>
          {meta.filter(Boolean).join(' · ')}
        </Text>
      </Pressable>
    </Row>
  );
}

/** Shaharlararo yo'l: poyezd, avtobus, samolyot — chipta havolasi bilan */
function MoveRow({
  stop,
  transfer,
  people,
  trip,
  last,
}: {
  stop: Stop;
  transfer: Transfer | null;
  people: number;
  trip: Trip;
  last: boolean;
}) {
  useI18n();
  const formatUsd = usePrice();
  const o = transfer?.chosen;
  const url = transfer ? transferLink(transfer, trip, people) : '';
  return (
    <Row time={stop.activity.time || '—'} last={last} dot={<View style={[st.dot, { backgroundColor: '#B3263A' }]} />}>
      <Pressable
        onPress={() => url && Linking.openURL(url)}
        disabled={!url}
        style={({ pressed }) => [st.move, pressed && { opacity: 0.75 }]}
        accessibilityRole={url ? 'link' : undefined}
      >
        <Text style={st.moveIcon}>{o ? MODE_ICON[o.mode] : '🧭'}</Text>
        <View style={{ flex: 1 }}>
          <Text style={st.stopTitle} numberOfLines={2}>
            {transfer ? `${transfer.fromTitle} → ${transfer.toTitle}` : activityTitle(stop.activity, null)}
          </Text>
          {o && (
            <Text style={st.stopMeta} numberOfLines={1}>
              {[
                tr(MODE_LABEL[o.mode]),
                o.name ? tr(o.name) : '',
                `~${formatMin(o.min)}`,
                formatUsd(o.usd),
                o.estimate ? tr('taxminiy') : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}
        </View>
        {!!url && <Icon name="external-link" size={14} color={colors.muted} />}
      </Pressable>
    </Row>
  );
}

function LegRow({ leg, from, to }: { leg: Leg; from: Stop; to: Stop }) {
  useI18n();
  const formatUsd = usePrice();
  const m = leg.mode ? MODE_STYLE[leg.mode] : null;
  const color = m?.color ?? colors.muted;
  const info = [leg.min ? `~${formatMin(leg.min)}` : '', leg.mode && leg.min ? (leg.cost ? formatUsd(leg.cost) : tr('Bepul')) : '']
    .filter(Boolean)
    .join(' · ');
  const open = () => Linking.openURL(directionsUrl(from.query, to.query, leg.mode));
  // Bir hudud ichida piyoda — ixcham bitta qator
  if (leg.mode === 'piyoda' && !leg.approx && leg.cost === 0 && leg.min <= 15) {
    return (
      <Row dashed>
        <Pressable onPress={open} style={({ pressed }) => [st.walk, pressed && { opacity: 0.7 }]} hitSlop={4}>
          <Icon name={m?.icon ?? 'user'} size={12} color={color} />
          <Text style={[st.walkText, { color }]}>{tr('Piyoda · ~{min}', { min: formatMin(leg.min) })}</Text>
        </Pressable>
      </Row>
    );
  }
  return (
    <Row dashed>
      <Pressable onPress={open} style={({ pressed }) => [st.leg, pressed && { opacity: 0.75 }]}>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={[st.modeChip, { backgroundColor: color + '1A' }]}>
              <Icon name={m?.icon ?? 'navigation'} size={12} color={color} />
              <Text style={[st.modeText, { color }]}>{m ? tr(m.label) : tr("Yo'l")}</Text>
            </View>
            {info ? (
              <Text style={st.legInfo}>
                {info}
                {leg.approx && leg.mode && leg.min > 0 ? <Text style={st.approx}> · {tr('taxminiy')}</Text> : null}
              </Text>
            ) : null}
          </View>
          <Text style={st.legLine} numberOfLines={2}>
            {tr(leg.line)}
          </Text>
        </View>
        <Icon name="navigation" size={14} color={colors.primary} />
      </Pressable>
    </Row>
  );
}

function FlightRow({ flight, last }: { flight: Flight; last: boolean }) {
  useI18n();
  const arrival = flight.kind === 'arrival';
  const dot = (
    <View style={st.planeDot}>
      <MaterialCommunityIcons name={arrival ? 'airplane-landing' : 'airplane-takeoff'} size={13} color="#fff" />
    </View>
  );
  if (arrival) {
    return (
      <Row time={flight.time} dot={dot} last={last}>
        <Text style={st.stopTitle}>{tr('Yetib kelish')}</Text>
        <Text style={st.stopDesc}>{tr('Aeroportdan shaharga borib, mehmonxonaga joylashish — taxminan 1,5 soat.')}</Text>
      </Row>
    );
  }
  return (
    <>
      <Row time={flight.leaveAt} dot={<View style={[st.dot, { backgroundColor: colors.night }]} />}>
        <Text style={st.stopTitle}>{tr("Aeroportga yo'lga chiqish")}</Text>
        <Text style={st.stopDesc}>{tr("Xalqaro reysga 3 soat oldin yetib boring: ro'yxatdan o'tish va tekshiruv.")}</Text>
      </Row>
      <Row time={flight.time} dot={dot} last={last}>
        <Text style={st.stopTitle}>{tr('Ketish reysi')}</Text>
        <Text style={st.stopDesc}>{tr("Oq yo'l! Xarajatlarni “Byudjet” bo'limida yakunlab qo'ying.")}</Text>
      </Row>
    </>
  );
}

function FreeRow({ from, to, last }: { from: string; to: string; last: boolean }) {
  useI18n();
  return (
    <Row time={from} last={last} dot={<View style={[st.dot, st.freeDot]} />}>
      <View style={st.free}>
        <Text style={st.freeTitle}>{tr("Bo'sh vaqt · {from}–{to}", { from, to })}</Text>
        <Text style={st.freeText}>{tr('Dam olish, bozor va xarid yoki yoqqan joyga qayta borish uchun.')}</Text>
      </View>
    </Row>
  );
}

const TIME_W = 48;
const RAIL_W = 22;

const st = StyleSheet.create({
  // Qulf
  lock: { backgroundColor: colors.card, borderRadius: 24, padding: 20, alignItems: 'center', ...shadow },
  lockIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  lockTitle: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  lockHint: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 20, marginTop: 6 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 18 },
  progressText: { fontSize: 15, fontWeight: '800', color: colors.text },
  progressPct: { fontSize: 15, fontWeight: '800', color: colors.primary },
  bar: { alignSelf: 'stretch', height: 10, borderRadius: 999, backgroundColor: colors.primaryLight, marginTop: 8, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999, backgroundColor: colors.primary },
  missingLabel: { alignSelf: 'flex-start', fontSize: 13, color: colors.muted, marginTop: 16, marginBottom: 8, fontWeight: '600' },
  missingWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignSelf: 'stretch' },
  missingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryLight,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  missingChipText: { color: colors.primaryDark, fontWeight: '700', fontSize: 13 },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 22,
    marginTop: 18,
  },
  lockBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  // Umumiy
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  pill: {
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
  pillText: { fontSize: 12, fontWeight: '700', color: colors.text },
  transit: { backgroundColor: colors.card, borderRadius: 22, padding: 14, borderWidth: 1, borderColor: colors.border, marginBottom: 14 },
  transitIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transitTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  transitText: { fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 18 },
  tipsToggle: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, alignSelf: 'flex-start' },
  tipsToggleText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  tipRow: { flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'flex-start' },
  tipDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary, marginTop: 7 },
  tipText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 17, marginTop: 4 },

  // Kun
  day: { backgroundColor: colors.card, borderRadius: 24, padding: 16, marginBottom: 14, ...shadow },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  dayNum: {
    width: 52,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumSmall: { color: '#DCDCFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  dayNumBig: { color: '#fff', fontSize: 22, fontWeight: '900', marginTop: -2 },
  dayDate: { fontSize: 16, fontWeight: '800', color: colors.text },
  dayAreas: { fontSize: 13, color: colors.primaryDark, fontWeight: '600', marginTop: 2 },
  dayStats: { fontSize: 12, color: colors.muted, marginTop: 3 },
  dayMap: { width: 40, height: 40, borderRadius: 13, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  dayEmpty: { fontSize: 14, color: colors.muted },
  timeline: {},
  row: { flexDirection: 'row' },
  time: { width: TIME_W, fontSize: 13, fontWeight: '800', color: colors.text, paddingTop: 1 },
  rail: { width: RAIL_W, alignItems: 'center' },
  railLine: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  railDashed: { backgroundColor: 'transparent', borderLeftWidth: 2, borderStyle: 'dashed', borderColor: colors.border, width: 0 },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 2, borderWidth: 3, borderColor: colors.card },
  freeDot: { backgroundColor: colors.aurora },
  planeDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, paddingLeft: 8, paddingBottom: 14 },
  stopTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: colors.text },
  done: { textDecorationLine: 'line-through', color: colors.muted },
  routeCity: { fontSize: 14, fontWeight: '700', color: colors.text },
  routeWay: { fontSize: 12, color: colors.muted, marginLeft: 14, marginVertical: 2 },
  dayCity: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 1 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FDE8EB', borderRadius: 14, padding: 10 },
  moveIcon: { fontSize: 20 },
  stopDesc: { fontSize: 13, color: colors.text, lineHeight: 19, marginTop: 3, opacity: 0.85 },
  stopMeta: { fontSize: 12, color: colors.muted, marginTop: 4 },
  leg: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.bg,
    borderRadius: 14,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  modeChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 3, paddingHorizontal: 8, borderRadius: 999 },
  modeText: { fontSize: 11, fontWeight: '800' },
  legInfo: { flex: 1, fontSize: 12, fontWeight: '700', color: colors.text },
  walk: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingVertical: 2 },
  walkText: { fontSize: 12, fontWeight: '700' },
  approx: { fontWeight: '400', color: colors.muted, fontStyle: 'italic' },
  legLine: { fontSize: 12, color: colors.muted, lineHeight: 16 },
  free: { backgroundColor: colors.auroraLight, borderRadius: 14, padding: 10 },
  freeTitle: { fontSize: 14, fontWeight: '800', color: '#0E8A6E' },
  freeText: { fontSize: 13, color: colors.text, marginTop: 2, lineHeight: 18 },
  allBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 11,
    backgroundColor: colors.primaryLight,
    marginTop: 4,
  },
  allBtnText: { color: colors.primaryDark, fontSize: 14, fontWeight: '800' },
});

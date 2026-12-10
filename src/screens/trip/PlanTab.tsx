import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { useScrollTop } from '../../hooks/useScrollTop';
import ActivityForm from '../../components/ActivityForm';
import SuggestionCard from '../../components/SuggestionCard';
import PlaceCard from '../../components/PlaceCard';
import PrayerStrip from '../../components/PrayerStrip';
import TripPlanSheet from '../../components/TripPlanSheet';
import TimePicker from '../../components/TimePicker';
import UmraGuide from '../../components/UmraGuide';
import { Card, Empty, Fab, Icon } from '../../components/ui';
import { confirm } from '../../confirm';
import { CITIES } from '../../destinations/data';
import { City } from '../../destinations/types';
import { kindStyle } from '../../kinds';
import { applyPlan, firstPlannableDay, placeById } from '../../planner';
import { colors } from '../../theme';
import { Activity, Trip, TripPrayers } from '../../types';
import { formatDate, formatMoney } from '../../utils';
import { activityCost } from '../../budget';
import { isUmraCity, umraStart } from '../../umra';
import { isMultiCity, routeLabel, stopCity, stopRanges } from '../../stops';
import { isMove } from '../../route';
import { common } from './styles';
import { tr, useI18n } from '../../i18n';
import { activityNote, activityTitle, areaName, cityName } from '../../i18n/data';

type Props = {
  trip: Trip;
  /** Zento bazasidagi shahar (bo'lmasa — reja faqat qo'lda) */
  city: City | null;
  day: string;
  /** Tanlangan kunning rejalari, vaqt bo'yicha */
  dayActivities: Activity[];
  /** Namoz vaqtlari (sozlamada yoqilgan yoki Umra safari bo'lsa) */
  prayers?: TripPrayers | null;
  onChange: (t: Trip) => void;
  /** Boshqa kunni tanlash (kun rejasi qo'shilgach — keyingi kunga o'tiladi) */
  onSelectDay?: (day: string) => void;
  /** Safar kunlari tartibda */
  days?: string[];
};

/** "Reja" tabi: butun sayohatga taklif, kunlik Zento taklifi va foydalanuvchi rejalari */
export default function PlanTab({ trip, city, day, dayActivities, prayers, onChange, onSelectDay, days = [] }: Props) {
  useI18n();
  // Boshqa kun tanlansa — o'sha kun boshidan ko'rinadi
  const scroll = useRef<ScrollViewInstance>(null);
  useScrollTop(scroll, day);
  // Butun reja tuzilgan bo'lsa — katta tugma o'rniga ixcham qator
  const planned = trip.activities.some((a) => a.placeId);
  /** Kun rejasi qo'shilgach — keyingi kunga (oxirgi kun bo'lsa — joyida qoladi) */
  const next = () => {
    const i = days.indexOf(day);
    if (i >= 0 && i < days.length - 1) onSelectDay?.(days[i + 1]);
  };
  const [form, setForm] = useState<{ open: boolean; item: Activity | null }>({ open: false, item: null });
  const [planSheet, setPlanSheet] = useState(false);
  // Vaqt belgisi bosilgan reja — soat oynasi shu uchun ochiladi
  const [quick, setQuick] = useState<Activity | null>(null);
  const firstDay = firstPlannableDay(trip);
  const showSuggestions = !!city && !!firstDay && day >= firstDay;
  // Ko'p shaharli safar: kunlik taklif — o'sha kuni turilgan shahardan, o'sha bosqich sanalari bilan
  const stage = useMemo(() => dayStage(trip, day), [trip, day]);
  const dayCity = stage ? (stopCity(stage.stop, city) ?? city) : city;

  const save = (a: Activity) => {
    const exists = trip.activities.some((x) => x.id === a.id);
    onChange({ ...trip, activities: exists ? trip.activities.map((x) => (x.id === a.id ? a : x)) : [...trip.activities, a] });
    setForm({ open: false, item: null });
  };
  const toggle = (id: string) => onChange({ ...trip, activities: trip.activities.map((a) => (a.id === id ? { ...a, done: !a.done } : a)) });
  const remove = (a: Activity) =>
    confirm(tr("Rejani o'chirish"), tr("“{title}” o'chirilsinmi?", { title: a.title }), () =>
      onChange({ ...trip, activities: trip.activities.filter((x) => x.id !== a.id) }),
    );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        {city && firstDay && planned && (
          <Pressable onPress={() => setPlanSheet(true)} style={st.replan} accessibilityRole="button">
            <Icon name="refresh-cw" size={15} color={colors.primary} />
            <Text style={st.replanText}>{tr('Butun rejani qayta tuzish')}</Text>
          </Pressable>
        )}
        {city && firstDay && !planned && (
          <Pressable onPress={() => setPlanSheet(true)} style={({ pressed }) => [st.planAll, pressed && { opacity: 0.85 }]}>
            <View style={st.planAllIcon}>
              <Icon name="calendar" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.planAllTitle}>{tr('Butun sayohatga reja tuzish')}</Text>
              <Text style={st.planAllSub}>
                {tr('{flag} {name} · har kunga yaqin joylar va ovqatlanish', {
                  flag: city.flag,
                  name: isMultiCity(trip) ? routeLabel(trip) : cityName(city),
                })}
              </Text>
            </View>
            <Icon name="chevron-right" size={22} color="#fff" />
          </Pressable>
        )}
        {isUmraCity(city) && <UmraGuide start={umraStart(trip)} />}
        {!city && trip.activities.length === 0 && (
          <View style={st.noCity}>
            <Text style={st.noCityText}>
              {tr(
                "🌍 “{destination}” hali Zento bazasida yo'q — rejani “+” orqali o'zingiz tuzasiz. Tayyor reja taklif qilinadigan shaharlar: {v}.",
                { destination: trip.destination, v: CITIES.map((c) => cityName(c)).join(', ') },
              )}
            </Text>
          </View>
        )}
        <Text style={common.section}>{formatDate(day, true)}</Text>
        {city && prayers && <PrayerStrip prayers={prayers} city={city} day={day} />}
        {showSuggestions && dayCity && (
          <SuggestionCard
            trip={stage?.trip ?? trip}
            city={dayCity}
            date={day}
            onApply={(items) => {
              onChange(applyPlan(trip, day, items));
              next();
            }}
          />
        )}
        {dayActivities.length === 0 && showSuggestions ? null : dayActivities.length === 0 ? (
          <Empty icon="🗺️" title={tr("Bu kun uchun reja yo'q")} hint={tr("“+” tugmasi orqali joy, tadbir yoki ish qo'shing.")} />
        ) : (
          <View style={{ gap: 10 }}>
            {dayActivities.map((a) => (
              <ActivityRow
                key={a.id}
                activity={a}
                city={city}
                currency={trip.currency}
                onToggle={() => toggle(a.id)}
                onTime={() => setQuick(a)}
                onEdit={() => setForm({ open: true, item: a })}
                onRemove={() => remove(a)}
              />
            ))}
          </View>
        )}
      </ScrollView>
      <Fab onPress={() => setForm({ open: true, item: null })} />

      <TimePicker
        visible={!!quick}
        onClose={() => setQuick(null)}
        targets={quick ? [{ key: 't', label: quick.title, value: quick.time, date: quick.date }] : []}
        dates={quick && days.includes(quick.date) ? days : undefined}
        onConfirm={(v, d) => {
          if (quick) {
            const time = v.t;
            const date = d ?? quick.date;
            onChange({ ...trip, activities: trip.activities.map((x) => (x.id === quick.id ? { ...x, time, date } : x)) });
          }
          setQuick(null);
        }}
      />
      <ActivityForm
        visible={form.open}
        date={day}
        initial={form.item}
        currency={trip.currency}
        days={days}
        onClose={() => setForm({ open: false, item: null })}
        onSave={save}
      />
      {city && (
        <TripPlanSheet
          visible={planSheet}
          trip={trip}
          city={city}
          prayers={!!prayers}
          onClose={() => setPlanSheet(false)}
          onApply={(plans, patch) => {
            onChange(plans.reduce((t, p) => applyPlan(t, p.date, p.items), { ...trip, ...patch }));
            setPlanSheet(false);
            // Tayyor rejani birinchi kunidan boshlab ko'rish
            if (plans[0]) onSelectDay?.(plans[0].date);
          }}
        />
      )}
    </View>
  );
}

const MOVE_STYLE = { icon: 'navigation' as const, color: '#B3263A', bg: '#FDE8EB' };

/** Ko'p shaharli safarda shu kunning bosqichi: shahri va faqat o'sha bosqich sanalari (o'tish kunida — keyingi shahar) */
function dayStage(trip: Trip, day: string) {
  if (!isMultiCity(trip)) return null;
  const ranges = stopRanges(trip);
  const k = ranges.findIndex((r, i) => day >= r.start && (day < r.end || i === ranges.length - 1));
  const r = ranges[k];
  if (!r) return null;
  return {
    stop: r,
    trip: {
      ...trip,
      startDate: r.start,
      endDate: r.end,
      arrival: k === 0 ? trip.arrival : undefined,
      departure: k === ranges.length - 1 ? trip.departure : undefined,
    },
  };
}

/** Bitta reja: belgilash, joy turi ikonkasi, vaqt, nom, manzil va izoh */
function ActivityRow({
  activity: a,
  city,
  currency,
  onToggle,
  onTime,
  onEdit,
  onRemove,
}: {
  activity: Activity;
  city: City | null;
  currency: string;
  onToggle: () => void;
  onTime: () => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const place = city && a.placeId ? placeById(city, a.placeId) : null;
  // Shaharlararo yo'l (rejadagi "move-N") — transport belgisi bilan
  const k = place ? kindStyle(place) : isMove(a.placeId) ? MOVE_STYLE : null;
  const note = activityNote(a, place);
  // Diqqatga sazovor joy — rasmli kartochka; ovqat va o'z ishlari — oddiy qator
  if (place && place.kind !== 'ovqat') {
    return (
      <PlaceCard
        place={place}
        title={activityTitle(a, place)}
        time={a.time || undefined}
        done={a.done}
        note={activityNote(a, place) || undefined}
        onPress={onEdit}
        onCheck={onToggle}
        onTime={onTime}
        onRemove={onRemove}
      />
    );
  }
  return (
    <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Pressable
        onPress={onToggle}
        hitSlop={8}
        style={[common.check, a.done && common.checkOn]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: a.done }}
        accessibilityLabel={tr('Bajarildi')}
      >
        {a.done && <Icon name="check" size={15} color="#fff" />}
      </Pressable>
      <View style={[st.kind, { backgroundColor: k?.bg ?? colors.primaryLight }]}>
        <Icon name={k?.icon ?? 'map-pin'} size={18} color={k?.color ?? colors.primary} />
      </View>
      <Pressable style={{ flex: 1 }} onPress={onEdit}>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          {a.time ? (
            <Pressable
              onPress={onTime}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={tr("Vaqtni o'zgartirish: {time}", { time: a.time })}
            >
              <Text style={st.time}>{a.time}</Text>
            </Pressable>
          ) : null}
          <Text style={[common.actTitle, a.done && common.doneText]}>{a.title}</Text>
        </View>
        {a.place ? (
          <View style={st.metaRow}>
            <Icon name="map-pin" size={13} color={colors.muted} />
            <Text style={common.meta}>{place ? areaName(a.place) : a.place}</Text>
          </View>
        ) : null}
        {note ? (
          <View style={st.metaRow}>
            <Icon name="info" size={13} color={colors.muted} />
            <Text style={[common.meta, { flex: 1 }]}>{note}</Text>
          </View>
        ) : null}
        {a.cost ? (
          <View style={st.metaRow}>
            <Icon name="credit-card" size={13} color={colors.muted} />
            <Text style={common.meta}>{formatMoney(activityCost(a, currency), currency)}</Text>
          </View>
        ) : null}
      </Pressable>
      <Pressable onPress={onRemove} hitSlop={8}>
        <Icon name="x" size={18} color={colors.muted} />
      </Pressable>
    </Card>
  );
}

const st = StyleSheet.create({
  kind: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  planAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary,
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
  },
  planAllIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planAllTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  replan: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-end', paddingVertical: 4, marginBottom: 2 },
  replanText: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  planAllSub: { color: '#DCDCFF', fontSize: 13, marginTop: 2 },
  noCity: { backgroundColor: colors.card, borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
  noCityText: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  time: {
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
    flexShrink: 0,
  },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 5, marginTop: 5 },
});

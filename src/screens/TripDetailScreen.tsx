import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CurrencyContext, normCurrency } from '../currency';
import { tripCity } from '../stops';
import { colors } from '../theme';
import { Trip } from '../types';
import { todayISO, tripDays } from '../utils';
import BudgetTab from './trip/BudgetTab';
import OverviewTab from './trip/OverviewTab';
import DayChips from './trip/DayChips';
import PackingTab from './trip/PackingTab';
import { useTripPrayers } from '../hooks/useTripPrayers';
import { usePrayersSetting } from '../store/settings';
import { useLive } from '../store/live';
import { CHECK_ON_OPEN } from '../flightRefresh';
import { isUmraCity } from '../umra';
import PlanTab from './trip/PlanTab';
import RouteTab from './trip/RouteTab';
import TripHero from './trip/TripHero';
import { tk, tr, useI18n } from '../i18n';

type Tab = 'overview' | 'plan' | 'route' | 'budget' | 'packing';

const TABS: [Tab, string][] = [
  ['overview', tk('Umumiy')],
  ['plan', tk('Reja')],
  ['route', tk("Yo'nalish")],
  ['budget', tk('Byudjet')],
  ['packing', tk('Jomadon')],
];

type Props = {
  trip: Trip;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onChange: (t: Trip) => void;
};

/**
 * Sayohat sahifasi: sarlavha, besh tab (Umumiy, Reja, Yo'nalish, Byudjet, Jomadon).
 * Tanlangan kun "Reja" va "Yo'nalish" tablari uchun umumiy.
 * Narxlar sayohat valyutasida ko'rsatiladi.
 */
export default function TripDetailScreen({ trip, onBack, onEdit, onDelete, onChange }: Props) {
  useI18n();
  // Safar davomida — kunlik reja, oldin — umumiy sahifa (xulosa, bronlar, hujjatlar)
  const narrow = useWindowDimensions().width < 380;
  const [tab, setTab] = useState<Tab>(() => (todayISO() >= trip.startDate && todayISO() <= trip.endDate ? 'plan' : 'overview'));
  const days = useMemo(() => tripDays(trip.startDate, trip.endDate), [trip.startDate, trip.endDate]);
  const [selectedDay, setSelectedDay] = useState(() => {
    const today = todayISO();
    return days.includes(today) ? today : (days[0] ?? trip.startDate);
  });
  // Sanalar tahrirlanib, tanlangan kun sayohatdan chiqib qolsa — birinchi kun
  const day = days.includes(selectedDay) ? selectedDay : (days[0] ?? trip.startDate);
  // Asosiy shahar: birinchi bosqich yoki manzil
  const { destination, stops } = trip;
  const city = useMemo(() => tripCity({ destination, stops }), [destination, stops]);
  // Namoz vaqtlari: Umra safarida doim, boshqa safarlarda — sozlamada yoqilgan bo'lsa
  const prayersOn = usePrayersSetting() || isUmraCity(city);
  const prayers = useTripPrayers(trip, city, prayersOn, onChange);
  // Safar ochilganda (va sanalari o'zgarganda) — aviabilet narxi yangilanadi (oxirgi tekshiruvdan 30 daqiqa o'tgan bo'lsa)
  const { checkTripFlight } = useLive();
  const tripRef = useRef(trip);
  useEffect(() => {
    tripRef.current = trip;
  }, [trip]);
  const flightKey = `${trip.id}|${trip.startDate}|${trip.endDate}|${trip.destination}`;
  useEffect(() => {
    checkTripFlight(tripRef.current, CHECK_ON_OPEN);
  }, [flightKey, checkTripFlight]);
  const dayActivities = trip.activities.filter((a) => a.date === day).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

  return (
    <CurrencyContext.Provider value={normCurrency(trip.currency)}>
      <View style={{ flex: 1 }}>
        <TripHero trip={trip} dayCount={days.length} onBack={onBack} onEdit={onEdit} onDelete={onDelete} />

        {/* Tor ekranda (besh tab sig'ishi uchun) — kichikroq yozuv */}
        <View style={st.tabs}>
          {TABS.map(([k, label]) => (
            <Pressable
              key={k}
              onPress={() => setTab(k)}
              style={[st.tab, narrow && st.tabNarrow, tab === k && st.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === k }}
            >
              <Text style={[st.tabText, narrow && st.tabTextNarrow, tab === k && st.tabTextActive]} numberOfLines={1}>
                {tr(label)}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === 'overview' && <OverviewTab trip={trip} city={city} days={days} onChange={onChange} onOpen={setTab} />}
        {tab === 'plan' && <DayChips days={days} selected={day} activities={trip.activities} onSelect={setSelectedDay} />}

        {tab === 'plan' && (
          <PlanTab
            trip={trip}
            city={city}
            day={day}
            dayActivities={dayActivities}
            prayers={prayers}
            onChange={onChange}
            onSelectDay={setSelectedDay}
            days={days}
          />
        )}
        {tab === 'route' && (
          <RouteTab
            trip={trip}
            city={city}
            day={day}
            onSelectDay={setSelectedDay}
            onGoPlan={(d) => {
              if (d) setSelectedDay(d);
              setTab('plan');
            }}
          />
        )}
        {tab === 'budget' && <BudgetTab trip={trip} city={city} dayCount={days.length} onChange={onChange} />}
        {tab === 'packing' && <PackingTab trip={trip} onChange={onChange} />}
      </View>
    </CurrencyContext.Provider>
  );
}

const st = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.card, marginHorizontal: 12, marginTop: 8, padding: 4, borderRadius: 999, gap: 2 },
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  tabNarrow: { paddingHorizontal: 4 },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, color: colors.muted, fontWeight: '700' },
  tabTextNarrow: { fontSize: 12 },
  tabTextActive: { color: '#fff' },
});

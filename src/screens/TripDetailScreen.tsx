import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Activity, Expense, Trip } from '../types';
import { colors, noOutline } from '../theme';
import { CATEGORIES, categoryInfo, formatDate, formatMoney, formatRange, todayISO, tripDays, tripStatus, uid } from '../utils';
import { confirm } from '../confirm';
import { Button, Card, Empty, Fab, Icon, IconButton, Pill, ProgressBar } from '../components/ui';
import CityImage from '../components/CityImage';
import ActivityForm from '../components/ActivityForm';
import ExpenseForm from '../components/ExpenseForm';
import SuggestionCard from '../components/SuggestionCard';
import { kindStyle } from '../kinds';
import TripPlanSheet from '../components/TripPlanSheet';
import RouteView from '../components/RouteView';
import { CurrencyContext, normCurrency } from '../currency';
import { applyPlan, firstPlannableDay, matchCity, placeById } from '../planner';
import { CITIES } from '../destinations/data';

type Tab = 'plan' | 'route' | 'budget' | 'packing';

type Props = {
  trip: Trip;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onChange: (t: Trip) => void;
};

export default function TripDetailScreen({ trip, onBack, onEdit, onDelete, onChange }: Props) {
  const [tab, setTab] = useState<Tab>('plan');
  const days = useMemo(() => tripDays(trip.startDate, trip.endDate), [trip.startDate, trip.endDate]);
  const today = todayISO();
  const [selectedDay, setSelectedDay] = useState(() => (days.includes(today) ? today : (days[0] ?? trip.startDate)));
  const day = days.includes(selectedDay) ? selectedDay : (days[0] ?? trip.startDate);

  const [activityForm, setActivityForm] = useState<{ open: boolean; item: Activity | null }>({ open: false, item: null });
  const [expenseForm, setExpenseForm] = useState<{ open: boolean; item: Expense | null }>({ open: false, item: null });
  const [newItem, setNewItem] = useState('');
  const [planSheet, setPlanSheet] = useState(false);
  const city = useMemo(() => matchCity(trip.destination), [trip.destination]);
  const firstDay = firstPlannableDay(trip);
  const showSuggestions = !!city && !!firstDay && day >= firstDay;

  const status = tripStatus(trip.startDate, trip.endDate);

  // ---- Reja ----
  const dayActivities = trip.activities.filter((a) => a.date === day).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

  const saveActivity = (a: Activity) => {
    const exists = trip.activities.some((x) => x.id === a.id);
    onChange({ ...trip, activities: exists ? trip.activities.map((x) => (x.id === a.id ? a : x)) : [...trip.activities, a] });
    setActivityForm({ open: false, item: null });
  };
  const toggleActivity = (id: string) =>
    onChange({ ...trip, activities: trip.activities.map((a) => (a.id === id ? { ...a, done: !a.done } : a)) });
  const removeActivity = (a: Activity) =>
    confirm("Rejani o'chirish", `“${a.title}” o'chirilsinmi?`, () =>
      onChange({ ...trip, activities: trip.activities.filter((x) => x.id !== a.id) }),
    );

  // ---- Byudjet ----
  const spent = trip.expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    total: trip.expenses.filter((e) => e.category === c.key).reduce((s, e) => s + e.amount, 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
  const expensesSorted = [...trip.expenses].sort((a, b) => b.date.localeCompare(a.date));

  const saveExpense = (e: Expense) => {
    const exists = trip.expenses.some((x) => x.id === e.id);
    onChange({ ...trip, expenses: exists ? trip.expenses.map((x) => (x.id === e.id ? e : x)) : [...trip.expenses, e] });
    setExpenseForm({ open: false, item: null });
  };
  const removeExpense = (e: Expense) =>
    confirm("Xarajatni o'chirish", `“${e.title}” o'chirilsinmi?`, () =>
      onChange({ ...trip, expenses: trip.expenses.filter((x) => x.id !== e.id) }),
    );

  // ---- Jomadon ----
  const packedCount = trip.packing.filter((p) => p.packed).length;
  const addPacking = () => {
    const name = newItem.trim();
    if (!name) return;
    onChange({ ...trip, packing: [...trip.packing, { id: uid(), name, packed: false }] });
    setNewItem('');
  };
  const togglePacking = (id: string) =>
    onChange({ ...trip, packing: trip.packing.map((p) => (p.id === id ? { ...p, packed: !p.packed } : p)) });
  const removePacking = (id: string) => onChange({ ...trip, packing: trip.packing.filter((p) => p.id !== id) });

  const defaultExpenseDate = today >= trip.startDate && today <= trip.endDate ? today : trip.startDate;

  return (
    <CurrencyContext.Provider value={normCurrency(trip.currency)}>
      <View style={{ flex: 1 }}>
        {/* Sarlavha: shahar rasmi */}
        <CityImage destination={trip.destination} style={st.hero} shade>
          <View style={st.headerRow}>
            <IconButton name="arrow-left" onPress={onBack} bg="rgba(255,255,255,0.92)" label="Orqaga" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton name="edit-2" onPress={onEdit} bg="rgba(255,255,255,0.92)" label="Tahrirlash" />
              <IconButton
                name="trash-2"
                color={colors.danger}
                bg="rgba(255,255,255,0.92)"
                label="O'chirish"
                onPress={() => confirm("Sayohatni o'chirish", `“${trip.name}” va undagi barcha ma'lumotlar o'chiriladi.`, onDelete)}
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
              {trip.name}
            </Text>
            <View style={st.heroMeta}>
              <Icon name="map-pin" size={14} color="#E6E6FF" />
              <Text style={st.sub} numberOfLines={1}>
                {trip.destination}
              </Text>
              <Icon name="calendar" size={14} color="#E6E6FF" />
              <Text style={st.sub}>
                {formatRange(trip.startDate, trip.endDate)} · {days.length} kun
              </Text>
            </View>
          </View>
        </CityImage>

        {/* Tablar */}
        <View style={st.tabs}>
          {(
            [
              ['plan', 'Reja'],
              ['route', "Yo'nalish"],
              ['budget', 'Byudjet'],
              ['packing', 'Jomadon'],
            ] as [Tab, string][]
          ).map(([k, label]) => (
            <Pressable key={k} onPress={() => setTab(k)} style={[st.tab, tab === k && st.tabActive]}>
              <Text style={[st.tabText, tab === k && st.tabTextActive]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>

        {(tab === 'plan' || tab === 'route') && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, flexShrink: 0 }}
            contentContainerStyle={st.days}
          >
            {days.map((d, i) => {
              const active = d === day;
              const count = trip.activities.filter((a) => a.date === d).length;
              return (
                <Pressable key={d} onPress={() => setSelectedDay(d)} style={[st.dayChip, active && st.dayChipActive]}>
                  <Text style={[st.dayNum, active && { color: '#fff' }]}>{i + 1}-kun</Text>
                  <Text style={[st.dayDate, active && { color: '#DCDCFF' }]}>{formatDate(d)}</Text>
                  <View
                    style={[st.dot, count === 0 && { backgroundColor: 'transparent' }, active && count > 0 && { backgroundColor: '#fff' }]}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {tab === 'route' && (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
            <Text style={st.section}>{formatDate(day, true)}</Text>
            <RouteView city={city} activities={dayActivities} onGoPlan={() => setTab('plan')} />
          </ScrollView>
        )}

        {tab === 'plan' && (
          <View style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
              {city && firstDay && (
                <Pressable onPress={() => setPlanSheet(true)} style={({ pressed }) => [st.planAll, pressed && { opacity: 0.85 }]}>
                  <View style={st.planAllIcon}>
                    <Icon name="calendar" size={22} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={st.planAllTitle}>Butun sayohatga reja tuzish</Text>
                    <Text style={st.planAllSub}>
                      {city.flag} {city.name} · har kunga yaqin joylar va ovqatlanish
                    </Text>
                  </View>
                  <Icon name="chevron-right" size={22} color="#fff" />
                </Pressable>
              )}
              {!city && trip.activities.length === 0 && (
                <View style={st.noCity}>
                  <Text style={st.noCityText}>
                    🌍 “{trip.destination}” hali Zento bazasida yo'q — rejani “+” orqali o'zingiz tuzasiz. Tayyor reja taklif qilinadigan
                    shaharlar: {CITIES.map((c) => c.name).join(', ')}.
                  </Text>
                </View>
              )}
              <Text style={st.section}>{formatDate(day, true)}</Text>
              {showSuggestions && city && (
                <SuggestionCard trip={trip} city={city} date={day} onApply={(items) => onChange(applyPlan(trip, day, items))} />
              )}
              {dayActivities.length === 0 && showSuggestions ? null : dayActivities.length === 0 ? (
                <Empty icon="🗺️" title="Bu kun uchun reja yo'q" hint="“+” tugmasi orqali joy, tadbir yoki ish qo'shing." />
              ) : (
                <View style={{ gap: 10 }}>
                  {dayActivities.map((a) => (
                    <Card key={a.id} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                      <Pressable onPress={() => toggleActivity(a.id)} hitSlop={8} style={[st.check, a.done && st.checkOn]}>
                        {a.done && <Icon name="check" size={15} color="#fff" />}
                      </Pressable>
                      {(() => {
                        const place = city && a.placeId ? placeById(city, a.placeId) : null;
                        const k = place ? kindStyle(place) : null;
                        return (
                          <View style={[st.kind, { backgroundColor: k?.bg ?? colors.primaryLight }]}>
                            <Icon name={k?.icon ?? 'map-pin'} size={18} color={k?.color ?? colors.primary} />
                          </View>
                        );
                      })()}
                      <Pressable style={{ flex: 1 }} onPress={() => setActivityForm({ open: true, item: a })}>
                        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                          {a.time ? <Text style={st.time}>{a.time}</Text> : null}
                          <Text style={[st.actTitle, a.done && st.doneText]}>{a.title}</Text>
                        </View>
                        {a.place ? (
                          <View style={st.metaRow}>
                            <Icon name="map-pin" size={13} color={colors.muted} />
                            <Text style={st.meta}>{a.place}</Text>
                          </View>
                        ) : null}
                        {a.note ? (
                          <View style={st.metaRow}>
                            <Icon name="info" size={13} color={colors.muted} />
                            <Text style={[st.meta, { flex: 1 }]}>{a.note}</Text>
                          </View>
                        ) : null}
                      </Pressable>
                      <Pressable onPress={() => removeActivity(a)} hitSlop={8}>
                        <Icon name="x" size={18} color={colors.muted} />
                      </Pressable>
                    </Card>
                  ))}
                </View>
              )}
            </ScrollView>
            <Fab onPress={() => setActivityForm({ open: true, item: null })} />
          </View>
        )}

        {tab === 'budget' && (
          <View style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 12 }}>
              <Card>
                <Text style={st.muted}>Sarflangan</Text>
                <Text style={st.big}>{formatMoney(spent, trip.currency)}</Text>
                {trip.budget > 0 ? (
                  <>
                    <View style={{ marginTop: 10 }}>
                      <ProgressBar value={spent / trip.budget} color={spent > trip.budget ? colors.danger : colors.primary} />
                    </View>
                    <View style={[st.rowBetween, { marginTop: 8 }]}>
                      <Text style={st.muted}>Byudjet: {formatMoney(trip.budget, trip.currency)}</Text>
                      <Text style={{ color: spent > trip.budget ? colors.danger : colors.success, fontWeight: '700' }}>
                        {spent > trip.budget
                          ? `Oshib ketdi: ${formatMoney(spent - trip.budget)}`
                          : `Qoldi: ${formatMoney(trip.budget - spent)}`}
                      </Text>
                    </View>
                    {days.length > 0 && (
                      <Text style={[st.muted, { marginTop: 6 }]}>
                        Kunlik o'rtacha limit: {formatMoney(Math.round(trip.budget / days.length), trip.currency)}
                      </Text>
                    )}
                  </>
                ) : (
                  <Text style={[st.muted, { marginTop: 6 }]}>Byudjet belgilanmagan. ✏️ tugmasi orqali qo'shishingiz mumkin.</Text>
                )}
              </Card>

              {byCategory.length > 0 && (
                <Card>
                  <Text style={st.cardTitle}>Toifalar bo'yicha</Text>
                  {byCategory.map((c) => (
                    <View key={c.key} style={{ marginTop: 10 }}>
                      <View style={st.rowBetween}>
                        <Text style={st.catLabel}>
                          {c.icon} {c.label}
                        </Text>
                        <Text style={st.catLabel}>{formatMoney(c.total)}</Text>
                      </View>
                      <View style={{ marginTop: 4 }}>
                        <ProgressBar value={c.total / spent} color={colors.accent} />
                      </View>
                    </View>
                  ))}
                </Card>
              )}

              <Text style={st.section}>Xarajatlar</Text>
              {expensesSorted.length === 0 ? (
                <Empty icon="💸" title="Hali xarajat yo'q" hint="“+” tugmasi orqali xarajat qo'shing." />
              ) : (
                expensesSorted.map((e) => {
                  const c = categoryInfo(e.category);
                  return (
                    <Pressable key={e.id} onPress={() => setExpenseForm({ open: true, item: e })}>
                      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <Text style={{ fontSize: 26 }}>{c.icon}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={st.actTitle}>{e.title}</Text>
                          <Text style={st.meta}>
                            {c.label} · {formatDate(e.date)}
                          </Text>
                        </View>
                        <Text style={st.amount}>{formatMoney(e.amount)}</Text>
                        <Pressable onPress={() => removeExpense(e)} hitSlop={8}>
                          <Icon name="x" size={18} color={colors.muted} />
                        </Pressable>
                      </Card>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
            <Fab onPress={() => setExpenseForm({ open: true, item: null })} />
          </View>
        )}

        {tab === 'packing' && (
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }} keyboardShouldPersistTaps="handled">
            <Card>
              <View style={st.rowBetween}>
                <Text style={st.cardTitle}>Tayyorgarlik</Text>
                <Text style={st.muted}>
                  {packedCount}/{trip.packing.length}
                </Text>
              </View>
              <View style={{ marginTop: 10 }}>
                <ProgressBar value={trip.packing.length ? packedCount / trip.packing.length : 0} color={colors.success} />
              </View>
              {trip.packing.length > 0 && packedCount === trip.packing.length && (
                <Text style={{ marginTop: 8, color: colors.success, fontWeight: '600' }}>🎉 Hammasi tayyor! Yaxshi yo'l!</Text>
              )}
            </Card>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={newItem}
                onChangeText={setNewItem}
                onSubmitEditing={addPacking}
                placeholder="Yangi buyum qo'shish..."
                placeholderTextColor="#A3A3BC"
                returnKeyType="done"
                style={[st.addInput, noOutline]}
              />
              <Button title="Qo'shish" onPress={addPacking} style={{ paddingVertical: 11 }} />
            </View>

            <Card style={{ paddingVertical: 4 }}>
              {trip.packing.length === 0 ? (
                <Empty icon="🎒" title="Ro'yxat bo'sh" />
              ) : (
                [...trip.packing]
                  .sort((a, b) => Number(a.packed) - Number(b.packed))
                  .map((p, i, arr) => (
                    <View key={p.id} style={[st.packRow, i < arr.length - 1 && st.divider]}>
                      <Pressable onPress={() => togglePacking(p.id)} style={st.packMain} hitSlop={6}>
                        <View style={[st.check, p.packed && st.checkOn]}>{p.packed && <Icon name="check" size={15} color="#fff" />}</View>
                        <Text style={[st.packText, p.packed && st.doneText]}>{p.name}</Text>
                      </Pressable>
                      <Pressable onPress={() => removePacking(p.id)} hitSlop={8}>
                        <Icon name="x" size={18} color={colors.muted} />
                      </Pressable>
                    </View>
                  ))
              )}
            </Card>
          </ScrollView>
        )}

        <ActivityForm
          visible={activityForm.open}
          date={day}
          initial={activityForm.item}
          onClose={() => setActivityForm({ open: false, item: null })}
          onSave={saveActivity}
        />
        {city && (
          <TripPlanSheet
            visible={planSheet}
            trip={trip}
            city={city}
            onClose={() => setPlanSheet(false)}
            onApply={(plans) => {
              onChange(plans.reduce((t, p) => applyPlan(t, p.date, p.items), trip));
              setPlanSheet(false);
            }}
          />
        )}
        <ExpenseForm
          visible={expenseForm.open}
          currency={trip.currency}
          defaultDate={defaultExpenseDate}
          initial={expenseForm.item}
          onClose={() => setExpenseForm({ open: false, item: null })}
          onSave={saveExpense}
        />
      </View>
    </CurrencyContext.Provider>
  );
}

const st = StyleSheet.create({
  kind: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hero: { height: 210, marginHorizontal: 12, marginTop: 8, borderRadius: 28, padding: 14, justifyContent: 'space-between' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroText: { gap: 6 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  title: { color: '#fff', fontSize: 26, fontWeight: '800' },
  sub: { color: '#E6E6FF', fontSize: 13, marginRight: 8 },
  tabs: { flexDirection: 'row', backgroundColor: colors.card, margin: 12, marginBottom: 0, padding: 5, borderRadius: 999, gap: 4 },
  tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 14, color: colors.muted, fontWeight: '700' },
  tabTextActive: { color: '#fff' },
  days: { paddingHorizontal: 12, paddingVertical: 12, gap: 8 },
  dayChip: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    minWidth: 76,
  },
  dayChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayNum: { fontWeight: '700', color: colors.text, fontSize: 14 },
  dayDate: { fontSize: 12, color: colors.muted, marginTop: 2 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 4 },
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
  planAllSub: { color: '#DCDCFF', fontSize: 13, marginTop: 2 },
  noCity: { backgroundColor: colors.card, borderRadius: 18, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
  noCityText: { fontSize: 13, color: colors.muted, lineHeight: 19 },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 10, marginTop: 4 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 14 },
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
  actTitle: { fontSize: 16, fontWeight: '600', color: colors.text, flexShrink: 1 },
  doneText: { textDecorationLine: 'line-through', color: colors.muted },
  meta: { fontSize: 13, color: colors.muted },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 5, marginTop: 5 },
  remove: { color: colors.muted, fontSize: 16, paddingHorizontal: 4 },
  muted: { color: colors.muted, fontSize: 13 },
  big: { fontSize: 28, fontWeight: '800', color: colors.text, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  catLabel: { fontSize: 14, color: colors.text },
  amount: { fontSize: 15, fontWeight: '700', color: colors.text },
  addInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: colors.card,
    color: colors.text,
  },
  packRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  packMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  packText: { fontSize: 16, color: colors.text },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
});

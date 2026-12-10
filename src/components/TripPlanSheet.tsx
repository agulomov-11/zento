import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { City, Place } from '../destinations/types';
import { usePrice } from '../currency';
import { DayPlan, fitsStyle, MEAL_LABEL, plannedPlaceIds } from '../planner';
import { DayKind, demand, hotelAreas, isFar, Itinerary, sightMinutes } from '../itinerary';
import { buildTripItinerary } from '../tripPlan';
import { tripFlight } from '../tripFlights';
import { isMultiCity, routeLabel, stopRanges, stopTitle, tripCities } from '../stops';
import { tripPrayerTimes } from '../prayer';
import { kindStyle } from '../kinds';
import { colors } from '../theme';
import { Trip } from '../types';
import { formatDate, formatRange, normTime, tripDays } from '../utils';
import FlightList from './FlightList';
import FlightTimes from './FlightTimes';
import { dayOf, Flight, hhmm } from '../flights';
import { useDepartureCode } from '../store/settings';
import { Button, Icon, IconName, ProgressBar, Sheet } from './ui';
import { tr, tk, useI18n } from '../i18n';
import { cityName, placeName } from '../i18n/data';
import {
  isUmraCity,
  MADINA,
  UMRA_COVERED,
  madinaNights,
  suggestedMadinaNights,
  tripNights,
  umraStart,
  UmraStart,
  umraStops,
} from '../umra';

/** Rejani qo'shganda sayohatga yoziladigan ma'lumot: reys vaqtlari va mehmonxona hududi */
export type TripPatch = Pick<Trip, 'arrival' | 'departure' | 'hotelArea' | 'stops'> &
  Partial<Pick<Trip, 'startDate' | 'flightPrice' | 'flightSource' | 'flightId' | 'flightCheckedAt' | 'flightFrom' | 'flightLink'>>;

type Props = {
  visible: boolean;
  trip: Trip;
  city: City;
  /** Reja namoz vaqtlari atrofida tuzilsinmi */
  prayers?: boolean;
  onClose: () => void;
  onApply: (plans: DayPlan[], patch: TripPatch) => void;
};

/**
 * Butun sayohat rejasi — uch qadamda, mantiqiy tartibda:
 * 1) reys vaqtlari va mehmonxona, 2) borish kerak bo'lgan joylar, 3) Zento ularni kunlarga bo'ladi.
 */
export default function TripPlanSheet({ visible, trip, city, prayers, onClose, onApply }: Props) {
  useI18n();
  const scroll = useRef<ScrollViewInstance>(null);
  return (
    <Sheet
      visible={visible}
      title={tr('{flag} {name}: butun reja', { flag: city.flag, name: isMultiCity(trip) ? routeLabel(trip) : cityName(city) })}
      onClose={onClose}
      tall
      scrollRef={scroll}
    >
      <Wizard
        trip={trip}
        city={city}
        prayers={prayers}
        onApply={onApply}
        onStep={() => scroll.current?.scrollTo({ y: 0, animated: false })}
      />
    </Sheet>
  );
}

const STEPS = [tk('Reys va mehmonxona'), tk('Joylar'), tk('Reja')];

const KIND: Record<DayKind, { label: string; icon: IconName; color: string; bg: string }> = {
  arrival: { label: tk('Kelish kuni'), icon: 'log-in', color: colors.primary, bg: colors.primaryLight },
  city: { label: tk("Shahar bo'ylab"), icon: 'map', color: colors.primary, bg: colors.primaryLight },
  far: { label: tk('Shahar tashqarisi'), icon: 'navigation', color: '#B5651D', bg: '#FDF0E1' },
  departure: { label: tk('Ketish kuni'), icon: 'log-out', color: colors.primary, bg: colors.primaryLight },
  rest: { label: tk("Bo'sh kun"), icon: 'sun', color: colors.aurora, bg: colors.auroraLight },
  transfer: { label: tk("O'tish kuni"), icon: 'shuffle', color: '#B3263A', bg: '#FDE8EB' },
  umra: { label: tk('Umra'), icon: 'moon', color: '#0E8A6E', bg: '#E2F7F0' },
};

/** Sheet ochiq paytdagi tarkib: har ochilishda boshidan */
function Wizard({ trip, city, prayers, onApply, onStep }: Pick<Props, 'trip' | 'city' | 'prayers' | 'onApply'> & { onStep: () => void }) {
  useI18n();
  const formatUsd = usePrice();
  const [step, setStep] = useState(0);
  // Har bir qadam tepadan ko'rinadi
  useEffect(onStep, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const [arrival, setArrival] = useState(trip.arrival ?? '');
  const [departure, setDeparture] = useState(trip.departure ?? '');
  const from = useDepartureCode();
  // Reys tanlansa vaqtlar o'zi yoziladi; bileti bor yoki reys yo'q bo'lsa — qo'lda
  const [flight, setFlight] = useState<Flight | null>(null);
  // Boshqa shahardan qaytilsa (open-jaw) — borish-qaytish reyslari ro'yxati to'g'ri kelmaydi, vaqtlar qo'lda
  const legs = tripFlight(trip, city, from);
  const openJaw = !!legs?.openJaw;
  const [manual, setManual] = useState(!!(trip.arrival || trip.departure) || !city.iata || city.iata === from || openJaw);
  const pickFlight = (f: Flight) => {
    setFlight(f);
    setArrival(hhmm(f.out.arrive));
    if (f.back) setDeparture(hhmm(f.back.depart));
  };
  // Tunda uchib ertasi kuni qo'nsa — sayohat (shahardagi kunlar) qo'nish kunidan boshlanadi
  const landed = flight ? dayOf(flight.out.arrive) : trip.startDate;
  const startDate = landed > trip.startDate && landed <= trip.endDate ? landed : trip.startDate;
  const areas = useMemo(() => hotelAreas(city), [city]);
  // '' — "Bilmayman": Zento tanlangan joylarga qarab tavsiya qiladi
  const [hotel, setHotel] = useState(trip.hotelArea && areas.includes(trip.hotelArea) ? trip.hotelArea : '');

  // Umra: qaysi shahardan boshlanadi va Madinada necha kecha
  const umra = isUmraCity(city);
  const nights = tripNights(trip);
  const [start, setStart] = useState<UmraStart>(() => (trip.stops ? umraStart(trip) : 'madina'));
  const [madina, setMadina] = useState(() => (trip.stops ? madinaNights(trip) : suggestedMadinaNights(nights)));
  // Ko'p shaharli safar (Umra'dan tashqari): bosqichlar o'zgarmaydi, har shahar — o'z mehmonxonasi va joylari
  const multi = !umra && isMultiCity(trip);
  const stops = umra ? umraStops(trip, start, madina) : trip.stops;
  const cities = useMemo(() => (multi ? tripCities(trip) : [city]), [multi, trip, city]);

  const style = trip.style ?? 2;
  // Rejada bor joylar va uslubga mos kelmaydiganlar ro'yxatda ko'rinmaydi
  const staged = umra && !!stops;
  const choices = useMemo(() => {
    const planned = plannedPlaceIds(trip);
    return cities
      .flatMap((c) => c.places)
      .filter((p) => p.kind !== 'ovqat' && !planned.has(p.id) && fitsStyle(p, style) && !(staged && UMRA_COVERED.includes(p.id)));
  }, [trip, cities, style, staged]);
  // Standart: "albatta ko'ring" (1-darajali) joylar belgilangan
  const [selected, setSelected] = useState<Set<string>>(() => new Set(choices.filter((p) => p.priority === 1).map((p) => p.id)));

  const arr = normTime(arrival);
  const dep = normTime(departure);
  const timesOk = arr !== null && dep !== null;
  const input = { ...trip, startDate, arrival: arr || undefined, departure: dep || undefined, hotelArea: hotel || undefined, stops };
  // Namoz vaqtlari — Umrada har kuni turgan shahar uchun (Madina kechalari o'zgarsa — qayta)
  const times = useMemo(
    () => (prayers ? tripPrayerTimes(input, city).days : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [prayers, city, startDate, trip.endDate, trip.prayers, start, madina],
  );

  // Sayr uchun jami vaqt (ovqatlarsiz) va tanlanganlarga kerak vaqt — "sig'adimi" ko'rsatkichi
  const capacity = useMemo(
    () => buildTripItinerary({ trip: input, city, selected: [], prayers: times }).days.reduce((n, d) => n + sightMinutes(d.window), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [city, startDate, trip.endDate, trip.stops, arr, dep, hotel, start, madina, times],
  );
  const need = choices.filter((p) => selected.has(p.id)).reduce((n, p) => n + demand(p), 0);

  const plan: Itinerary | null = useMemo(
    () => (step === 2 ? buildTripItinerary({ trip: input, city, selected: [...selected], prayers: times }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step],
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const s = new Set(prev);
      if (!s.delete(id)) s.add(id);
      return s;
    });

  return (
    <>
      <Steps step={step} onPick={(i) => i < step && setStep(i)} />

      {step === 0 && (
        <>
          <Text style={st.h}>✈️ {tr('Aviabilet')}</Text>
          <Text style={st.hint}>
            {tr(
              "Reysni tanlang — qo'nish va uchish vaqti rejaga o'zi yoziladi: birinchi kuni reja mehmonxonaga joylashgandan keyin boshlanadi, oxirgi kuni reysdan 2 soat oldin aeroportda bo'lasiz.",
            )}
          </Text>
          {manual ? (
            <>
              <FlightTimes
                arrival={arrival}
                departure={departure}
                onArrival={setArrival}
                onDeparture={setDeparture}
                arrivalLabel={tr('Uchib kelish ({date})', { date: formatDate(trip.startDate) })}
                departureLabel={tr('Uchib ketish ({date})', { date: formatDate(trip.endDate) })}
                arrivalDate={trip.startDate}
                departureDate={trip.endDate}
              />
              {openJaw && (
                <Text style={st.hint}>
                  {tr('Borish — {a}ga, qaytish — {b}dan: ikkita bir tomonlama bilet (Umumiy → Bronlar).', {
                    a: legs?.out.toName ?? '',
                    b: legs?.back.fromName ?? '',
                  })}
                </Text>
              )}
              {!!city.iata && city.iata !== from && !openJaw && (
                <Pressable onPress={() => setManual(false)} hitSlop={6}>
                  <Text style={st.link}>{tr('Reyslarni ko‘rsatish')}</Text>
                </Pressable>
              )}
            </>
          ) : (
            <>
              <FlightList
                from={from}
                city={city}
                depart={trip.startDate}
                ret={trip.endDate}
                selected={flight?.id ?? null}
                onSelect={pickFlight}
              />
              <Pressable
                onPress={() => {
                  setFlight(null);
                  setManual(true);
                }}
                hitSlop={6}
              >
                <Text style={st.link}>{tr("Biletim bor yoki reys mos emas — vaqtni o'zim kiritaman")}</Text>
              </Pressable>
            </>
          )}

          {umra && nights >= 2 && (
            <>
              <Text style={st.h}>🕋 {tr('Umra safari')}</Text>
              <Text style={st.hint}>{tr('Qaysi shahardan boshlaysiz? Har shaharda mehmonxona alohida, o‘rtada — Haramayn poyezdi.')}</Text>
              <View style={st.chips}>
                <Chip text={tr('Avval Madina')} on={start === 'madina'} onPress={() => setStart('madina')} />
                <Chip text={tr('Avval Makka')} on={start === 'makka'} onPress={() => setStart('makka')} />
              </View>
              <View style={st.nights}>
                <Text style={st.nightsText}>{tr('Madinada: {n} kecha · Makkada: {m} kecha', { n: madina, m: nights - madina })}</Text>
                <Stepper value={madina} min={0} max={nights - 1} onChange={setMadina} />
              </View>
              {madina === 0 && <Text style={st.hint}>{tr('Madinaga bormasangiz — butun safar Makkada.')}</Text>}
            </>
          )}

          <Text style={st.h}>🏨 {tr('Mehmonxona qayerda?')}</Text>
          {umra && stops ? (
            <Text style={st.hint}>
              {tr('Madinada — Masjid an-Nabaviy yonida, Makkada — Masjid al-Haram yonida: har kuni yo‘l shu yerdan boshlanadi.')}
            </Text>
          ) : multi ? (
            <Text style={st.hint}>
              {tr(
                "Har shaharda mehmonxona alohida: Zento tanlangan joylaringizga qarab eng qulay hududni tavsiya qiladi. Shaharlar orasidagi yo'l — rejada o'tish kuni.",
              )}
            </Text>
          ) : (
            <>
              <Text style={st.hint}>{tr('Har kuni yo‘l shu yerdan boshlanadi va shu yerda tugaydi.')}</Text>
              <View style={st.chips}>
                <Chip text={tr('Bilmayman — Zento tavsiya qiladi')} on={!hotel} onPress={() => setHotel('')} />
                {areas.map((a) => (
                  <Chip key={a} text={tr(a)} on={hotel === a} onPress={() => setHotel(a)} />
                ))}
              </View>
            </>
          )}
          <Button title={tr('Keyingi: joylarni tanlash')} onPress={() => setStep(1)} disabled={!timesOk} style={{ marginTop: 18 }} />
        </>
      )}

      {step === 1 && (
        <>
          <Text style={st.hint}>
            {tr(
              "Borishni xohlagan joylaringizni belgilang. Zento ularni kunlarga bo'ladi: bir-biriga yaqinlari — bir kunga, shahar tashqarisidagilari — alohida kunga.",
            )}
          </Text>
          <View style={st.capacity}>
            <Text style={st.capText}>
              {tr('Tanlandi: ~{need} soat · sayohatda ~{cap} soat bor', {
                need: Math.round(need / 60),
                cap: Math.round(capacity / 60),
              })}
            </Text>
            <ProgressBar value={capacity ? Math.min(1, need / capacity) : 0} color={need > capacity ? colors.danger : colors.primary} />
            {need > capacity && <Text style={st.capWarn}>{tr("Hammasi sig'maydi — kamroq muhimlari chetda qoladi.")}</Text>}
          </View>
          {cities.map((c) => (
            <React.Fragment key={c.id}>
              {multi && (
                <Text style={st.h}>
                  {c.flag} {cityName(c)}
                </Text>
              )}
              <PlaceGroups
                city={c}
                places={choices.filter((p) => c.places.includes(p))}
                selected={selected}
                onToggle={toggle}
                areaOrder={staged ? stops?.flatMap((s) => c.regions?.[s.region ?? 0] ?? []) : undefined}
              />
            </React.Fragment>
          ))}
          <View style={st.row2}>
            <Button title={tr('Orqaga')} variant="ghost" onPress={() => setStep(0)} style={{ flex: 1 }} />
            <Button title={tr('Reja tuzish')} onPress={() => setStep(2)} disabled={selected.size === 0} style={{ flex: 2 }} />
          </View>
        </>
      )}

      {step === 2 && plan && (
        <>
          {plan.stays ? (
            plan.stays.map((s) => (
              <View key={s.start} style={st.hotel}>
                <Icon name="home" size={18} color={colors.primary} />
                <Text style={st.hotelText}>
                  {multi
                    ? tr('{city} ({dates}): mehmonxona — {area}.', {
                        city: stopTitle({ city: s.city ?? city.id, region: s.region }, city),
                        dates: formatRange(s.start, s.end),
                        area: tr(s.area),
                      })
                    : tr(
                        s.region === MADINA
                          ? 'Madina ({dates}): mehmonxona — {area} yonida.'
                          : 'Makka ({dates}): mehmonxona — {area} yonida.',
                        {
                          dates: formatRange(s.start, s.end),
                          area: tr(s.area),
                        },
                      )}
                </Text>
              </View>
            ))
          ) : (
            <View style={st.hotel}>
              <Icon name="home" size={18} color={colors.primary} />
              <Text style={st.hotelText}>
                {plan.hotelRecommended
                  ? tr('Mehmonxona: {area} — tanlangan joylarga eng qulay hudud (Zento tavsiyasi).', { area: tr(plan.hotelArea) })
                  : tr('Mehmonxona: {area}.', { area: tr(plan.hotelArea) })}
              </Text>
            </View>
          )}
          {plan.days.map((d) => (
            <DayCard key={d.date} day={d} n={tripDays(startDate, trip.endDate).indexOf(d.date) + 1} />
          ))}
          {plan.leftover.length > 0 && (
            <View style={st.leftover}>
              <Text style={st.leftTitle}>{tr("Sig'madi ({n})", { n: plan.leftover.length })}</Text>
              <Text style={st.leftText}>
                {plan.leftover.map((p) => placeName(p)).join(', ')}.{' '}
                {tr("Kunlarni ko'paytiring yoki keyinroq kun rejasiga qo'lda qo'shing.")}
              </Text>
            </View>
          )}
          <Text style={st.note}>{tr("Qo'shgandan keyin har bir kunni alohida o'zgartira olasiz. Narxlar taxminiy, 1 kishi uchun.")}</Text>
          <View style={st.row2}>
            <Button title={tr('Orqaga')} variant="ghost" onPress={() => setStep(1)} style={{ flex: 1 }} />
            <Button
              title={tr("Rejaga qo'shish · {usd}", { usd: formatUsd(plan.days.reduce((n, d) => n + d.estCost, 0)) })}
              onPress={() =>
                onApply(
                  plan.days.filter((d) => d.items.length),
                  {
                    arrival: input.arrival,
                    departure: input.departure,
                    hotelArea: plan.hotelArea,
                    stops: withHotels(input, plan),
                    ...(startDate !== trip.startDate ? { startDate } : {}),
                    // Tanlangan reys narxi (bir kishi, borish-qaytish) — safar narxida
                    // Namuna reys (server javob bermagan) — keyin haqiqiy eng arzon narx bilan almashtiriladi
                    ...(flight && !manual ? pickedFlight(flight, from) : {}),
                  },
                )
              }
              style={{ flex: 2 }}
            />
          </View>
        </>
      )}
    </>
  );
}

/** Har bosqichga reja tanlagan (yoki tavsiya qilgan) mehmonxona hududi yoziladi */
function withHotels(trip: Pick<Trip, 'startDate' | 'endDate' | 'stops'>, plan: Itinerary): Trip['stops'] {
  if (!trip.stops || !plan.stays) return trip.stops;
  const ranges = stopRanges(trip);
  return trip.stops.map((s, i) => {
    const area = plan.stays?.[ranges.findIndex((r) => r.index === i)]?.area;
    return area ? { ...s, hotelArea: area } : s;
  });
}

function pickedFlight(f: Flight, from: string): TripPatch {
  return f.id.startsWith('sample-')
    ? {
        flightPrice: f.price,
        flightSource: 'auto',
        flightId: undefined,
        flightCheckedAt: undefined,
        flightFrom: undefined,
        flightLink: undefined,
      }
    : { flightPrice: f.price, flightSource: 'picked', flightId: f.id, flightCheckedAt: Date.now(), flightFrom: from, flightLink: f.link };
}

function Steps({ step, onPick }: { step: number; onPick: (i: number) => void }) {
  return (
    <View style={st.steps}>
      {STEPS.map((s, i) => (
        <Pressable key={s} onPress={() => onPick(i)} style={st.step} accessibilityRole="button">
          <View style={[st.stepDot, i <= step && st.stepDotOn]}>
            {i < step ? (
              <Icon name="check" size={12} color="#fff" />
            ) : (
              <Text style={[st.stepNum, i <= step && { color: '#fff' }]}>{i + 1}</Text>
            )}
          </View>
          <Text style={[st.stepText, i === step && { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>
            {tr(s)}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <View style={st.stepper}>
      <Pressable
        onPress={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        style={[st.stepBtn, value <= min && { opacity: 0.35 }]}
        accessibilityRole="button"
        accessibilityLabel={tr('Kamaytirish')}
      >
        <Icon name="minus" size={16} color={colors.primary} />
      </Pressable>
      <Pressable
        onPress={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        style={[st.stepBtn, value >= max && { opacity: 0.35 }]}
        accessibilityRole="button"
        accessibilityLabel={tr("Ko'paytirish")}
      >
        <Icon name="plus" size={16} color={colors.primary} />
      </Pressable>
    </View>
  );
}

function Chip({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[st.chip, on && st.chipOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
      <Text style={[st.chipText, on && { color: '#fff' }]}>{text}</Text>
    </Pressable>
  );
}

/** Joylar hududlar bo'yicha; shahar tashqarisidagilar — alohida guruh oxirida */
function PlaceGroups({
  city,
  places,
  selected,
  onToggle,
  areaOrder,
}: {
  city: City;
  places: Place[];
  selected: Set<string>;
  onToggle: (id: string) => void;
  /** Bosqichli safar: hududlar shu tartibda, "shahar tashqarisi" guruhisiz */
  areaOrder?: string[];
}) {
  const groups = useMemo(() => {
    if (areaOrder) {
      return areaOrder.map((a) => ({ title: tr(a), list: places.filter((p) => p.area === a) })).filter((g) => g.list.length);
    }
    const inner = city.areas
      .map((a) => ({ title: tr(a), list: places.filter((p) => p.area === a && !isFar(city, p)) }))
      .filter((g) => g.list.length);
    const far = places.filter((p) => isFar(city, p));
    return far.length ? [...inner, { title: tr('Shahar tashqarisi — alohida kun'), list: far }] : inner;
  }, [city, places, areaOrder]);
  return (
    <>
      {groups.map((g) => (
        <View key={g.title} style={st.group}>
          <Text style={st.groupTitle}>{g.title}</Text>
          {g.list
            .sort((a, b) => a.priority - b.priority)
            .map((p) => {
              const on = selected.has(p.id);
              const k = kindStyle(p);
              return (
                <Pressable
                  key={p.id}
                  onPress={() => onToggle(p.id)}
                  style={st.place}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <View style={[st.check, on && st.checkOn]}>{on && <Icon name="check" size={14} color="#fff" />}</View>
                  <View style={[st.kind, { backgroundColor: k.bg }]}>
                    <Icon name={k.icon} size={14} color={k.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={st.placeName} numberOfLines={1}>
                      {placeName(p)}
                    </Text>
                    <Text style={st.placeMeta}>
                      {p.priority === 1 ? `★ ${tr('Albatta')} · ` : ''}
                      {tr('~{h} soat', { h: p.hours })}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
        </View>
      ))}
    </>
  );
}

function DayCard({ day, n }: { day: Itinerary['days'][number]; n: number }) {
  const formatUsd = usePrice();
  const k = KIND[day.kind];
  return (
    <View style={st.day}>
      <View style={st.dayHead}>
        <Text style={st.dayTitle}>{tr('{n}-kun · {date}', { n, date: formatDate(day.date, true) })}</Text>
        <View style={[st.badge, { backgroundColor: k.bg }]}>
          <Icon name={k.icon} size={12} color={k.color} />
          <Text style={[st.badgeText, { color: k.color }]}>{tr(k.label)}</Text>
        </View>
      </View>
      {day.notes.map((t) => (
        <Text key={t} style={st.dayNote}>
          {t}
        </Text>
      ))}
      {day.items.map((it) => {
        const ks = kindStyle(it.place);
        return (
          <View key={it.key} style={st.itemRow}>
            <Text style={st.time}>{it.time}</Text>
            <View style={[st.kindSm, { backgroundColor: ks.bg }]}>
              <Icon name={ks.icon} size={12} color={ks.color} />
            </View>
            <Text style={[st.item, (it.meal || it.prayer) && { color: colors.muted }]} numberOfLines={1}>
              {it.meal ? `${tr(MEAL_LABEL[it.meal])}: ${placeName(it.place)}` : placeName(it.place)}
            </Text>
          </View>
        );
      })}
      {day.estCost > 0 && <Text style={st.cost}>{formatUsd(day.estCost)}</Text>}
    </View>
  );
}

const st = StyleSheet.create({
  steps: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  step: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotOn: { backgroundColor: colors.primary },
  stepNum: { fontSize: 12, fontWeight: '800', color: colors.primary },
  stepText: { flex: 1, fontSize: 12, color: colors.muted },
  h: { fontSize: 16, fontWeight: '800', color: colors.text, marginTop: 6, marginBottom: 4 },
  hint: { fontSize: 13, color: colors.muted, lineHeight: 19, marginBottom: 10 },
  row2: { flexDirection: 'row', gap: 10, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  nights: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 10,
    marginTop: 10,
    marginBottom: 6,
  },
  nightsText: { flex: 1, fontSize: 14, fontWeight: '700', color: colors.text },
  stepper: { flexDirection: 'row', gap: 8 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  capacity: { backgroundColor: colors.primaryLight, borderRadius: 14, padding: 12, gap: 8, marginBottom: 12 },
  capText: { fontSize: 13, fontWeight: '700', color: colors.text },
  capWarn: { fontSize: 12, color: colors.danger },
  group: { marginBottom: 10 },
  groupTitle: { fontSize: 13, fontWeight: '800', color: colors.muted, textTransform: 'uppercase', marginBottom: 4 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 },
  placeName: { fontSize: 15, color: colors.text, fontWeight: '600' },
  placeMeta: { fontSize: 12, color: colors.muted, marginTop: 1 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary },
  kind: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  hotel: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  hotelText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 18 },
  day: { borderWidth: 1.5, borderColor: colors.border, borderRadius: 20, padding: 12, marginBottom: 10, backgroundColor: '#fff' },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  dayTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  dayNote: { fontSize: 12, color: colors.muted, lineHeight: 17, marginBottom: 4 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 },
  item: { flex: 1, fontSize: 14, color: colors.text },
  kindSm: { width: 22, height: 22, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  time: { fontSize: 12, fontWeight: '800', color: colors.primary, width: 40 },
  cost: { fontSize: 12, fontWeight: '700', color: colors.primary, textAlign: 'right', marginTop: 4 },
  leftover: { backgroundColor: '#FFF6E5', borderRadius: 14, padding: 12, marginBottom: 10 },
  leftTitle: { fontSize: 13, fontWeight: '800', color: '#8A5A00', marginBottom: 2 },
  leftText: { fontSize: 13, color: '#8A5A00', lineHeight: 18 },
  note: { fontSize: 12, color: colors.muted, marginVertical: 10, lineHeight: 17 },
  link: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 10 },
});

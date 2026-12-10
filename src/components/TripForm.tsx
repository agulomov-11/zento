import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stop, Trip } from '../types';
import { colors } from '../theme';
import { daysBetween, DEFAULT_PACKING, parseAmount, parseDate, normTime, todayISO, toISO, uid } from '../utils';
import { balanceStops, fitStops, isMultiCity, tripCities, tripCity } from '../stops';
import StopsEditor from './StopsEditor';
import { UMRA_CITY } from '../umra';
import { CURRENCIES, CurrencyCode, normCurrency } from '../currency';
import DateRangeCalendar from './DateRangeCalendar';
import FlightTimes from './FlightTimes';
import { Button, Field, Icon, Sheet } from './ui';
import { matchCity, STYLE_INFO } from '../planner';
import { CITIES } from '../destinations/data';
import { BudgetStyle } from '../destinations/types';
import { tr, useI18n } from '../i18n';
import { cityName } from '../i18n/data';
import { departureName } from '../links';
import { planForBudget } from '../budgetPlan';
import { useDepartureCode } from '../store/settings';
import { TEMPLATES, TripTemplate } from '../templates';

type Props = {
  visible: boolean;
  initial?: Trip | null;
  /** Bosh sahifadan tanlangan shahar (yangi sayohat uchun) */
  preset?: string;
  /** Yangi sayohat uchun standart valyuta (profil sozlamasi) */
  defaultCurrency: CurrencyCode;
  onClose: () => void;
  onSave: (trip: Trip) => void;
};

export default function TripForm({ visible, initial, preset, defaultCurrency, onClose, onSave }: Props) {
  useI18n();
  return (
    <Sheet visible={visible} title={initial ? tr('Sayohatni tahrirlash') : tr('Yangi sayohat')} onClose={onClose}>
      <TripFormBody initial={initial} preset={preset} defaultCurrency={defaultCurrency} onSave={onSave} />
    </Sheet>
  );
}

/** Bugundan uch kun keyin — yangi sayohatning standart qaytish sanasi */
function inThreeDays(): string {
  const t = new Date();
  return toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 3));
}

/**
 * Forma maydonlari. Sheet (Modal) yopilganda ichidagisi o'chiriladi, shuning uchun
 * har ochilishda holat `initial`dan yangidan olinadi — qayta tiklash effekti kerak emas.
 */
function TripFormBody({ initial, preset, defaultCurrency, onSave }: Omit<Props, 'visible' | 'onClose'>) {
  useI18n();
  const [name, setName] = useState(initial?.name ?? (preset ? `${preset} sayohati` : ''));
  const [destination, setDestination] = useState(initial?.destination ?? preset ?? '');
  const [startDate, setStart] = useState(initial?.startDate ?? todayISO());
  const [endDate, setEnd] = useState(initial?.endDate ?? inThreeDays);
  const [budget, setBudget] = useState(initial ? String(initial.budget || '') : '');
  const [currency, setCurrency] = useState<CurrencyCode>(initial ? normCurrency(initial.currency) : defaultCurrency);
  // Rasm har harf yozilganda emas, yozib bo'lgach yangilansin
  const [photoFor, setPhotoFor] = useState(destination);
  useEffect(() => {
    const t = setTimeout(() => setPhotoFor(destination.trim().length >= 3 ? destination : ''), 600);
    return () => clearTimeout(t);
  }, [destination]);
  const [style, setStyle] = useState<BudgetStyle>(initial?.style ?? 2);
  const [travelers, setTravelers] = useState(initial?.travelers ?? 1);
  const [arrival, setArrival] = useState(initial?.arrival ?? '');
  const [departure, setDeparture] = useState(initial?.departure ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Oson boshlash: yangi safarga reja darhol tuziladi (keyin har kunni o'zgartirish mumkin)
  const [auto, setAuto] = useState(true);
  const from = useDepartureCode();
  // Bir nechta shahar: yo'nalish (2 tadan kam — bitta shahar, manzil maydonidan)
  const [stops, setStops] = useState<Stop[]>(() => (initial && isMultiCity(initial) ? (initial.stops ?? []) : []));
  const multi = stops.length >= 2;
  const nights = Math.max(0, daysBetween(startDate, endDate));
  const shown = multi ? balanceStops(stops, nights) : null;
  const baseCity = matchCity(destination);
  const firstCity = multi ? CITIES.find((c) => c.id === stops[0].city) : null;
  const changeStops = (next: Stop[]) => {
    if (next.length >= 2) return setStops(next);
    // Bitta shahar qoldi — u manzil maydoniga qaytadi
    const c = next[0] && CITIES.find((x) => x.id === next[0].city);
    if (c) setDestination(c.name);
    setStops([]);
  };

  const applyTemplate = (tp: TripTemplate) => {
    const t = new Date();
    const a = toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 14));
    setName(tr(tp.name));
    setDestination(tp.destination);
    setStops(tp.stops ?? []);
    setStart(a);
    setEnd(toISO(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 14 + tp.nights)));
  };
  const planCity = multi ? firstCity : baseCity;

  const submit = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = tr('Sayohat nomini kiriting');
    if (!multi && !destination.trim()) e.destination = tr('Manzilni kiriting');
    if (multi && !shown) e.stops = tr('Har shaharga kamida 1 kecha kerak');
    if (!parseDate(startDate) || !parseDate(endDate) || endDate < startDate) e.dates = tr('Kalendardan sanalarni tanlang');
    const b = budget.trim() ? parseAmount(budget) : 0;
    if (Number.isNaN(b) || b < 0) e.budget = tr('Raqam kiriting');
    // Vaqt bosib tanlanadi (har doim to'g'ri), eski yozuvlar ham shu ko'rinishga keltiriladi
    const arr = normTime(arrival);
    const dep = normTime(departure);
    setErrors(e);
    if (Object.keys(e).length) return;

    // Manzil boshqa shaharga o'zgarsa — eski shaharning bosqichlari, mehmonxonasi va reys narxi endi to'g'ri emas
    const dest = multi && firstCity ? firstCity.name : destination.trim();
    const newCity = multi && firstCity ? firstCity : matchCity(dest);
    const noFlight: Partial<Trip> = {
      flightPrice: undefined,
      flightSource: undefined,
      flightId: undefined,
      flightLink: undefined,
      flightCheckedAt: undefined,
      flightFrom: undefined,
    };
    // Reys birinchi shaharga: u o'zgarsa — eski reys narxi endi to'g'ri emas
    // Qaytish oxirgi shahardan: u ham o'zgarsa — reys narxi eskirgan
    const lastOf = (list?: Stop[]) => (list && list.length >= 2 ? list[list.length - 1].city : undefined);
    const sameEnd = !initial || (lastOf(initial.stops) ?? tripCity(initial)?.id) === (multi ? lastOf(stops) : newCity?.id);
    const sameStart = sameEnd && (!initial || tripCity(initial)?.id === newCity?.id || (!newCity && initial.destination === dest));
    const wasMulti = !!initial && isMultiCity(initial);
    const sameCity = !initial || initial.destination === dest || (!!newCity && tripCities(initial).some((c) => c.id === newCity.id));
    const kept = wasMulti ? initial?.stops?.find((x) => x.city === newCity?.id) : undefined;
    const reset: Partial<Trip> = multi
      ? { stops: shown ?? undefined, ...(sameStart ? {} : noFlight) }
      : wasMulti
        ? // Ko'p shaharlidan bitta shaharga: o'sha shaharning mehmonxonasi qoladi
          { stops: undefined, hotelArea: kept?.hotelArea, hotelPrice: kept?.hotelPrice, ...(sameStart ? {} : noFlight) }
        : sameCity
          ? // Sanalar o'zgarsa — bosqichlar kechalari yangi muddatga moslanadi
            { stops: fitStops(initial?.stops, nights) }
          : { stops: undefined, hotelArea: undefined, hotelPrice: undefined, ...noFlight };

    const trip: Trip = {
      // Formada yo'q maydonlar (mehmonxona hududi, Umra bosqichlari, namoz vaqtlari, reys narxi) saqlanib qoladi
      ...initial,
      id: initial?.id ?? uid(),
      name: name.trim(),
      ...reset,
      destination: dest,
      startDate,
      endDate,
      budget: b,
      currency,
      activities: initial?.activities ?? [],
      expenses: initial?.expenses ?? [],
      packing: initial?.packing ?? DEFAULT_PACKING.map((n) => ({ id: uid(), name: n, packed: false })),
      createdAt: initial?.createdAt ?? Date.now(),
      style,
      // Uslub yoki byudjet qo'lda o'zgarsa — "byudjetga moslab tuzildi" belgisi endi to'g'ri emas
      budgetFit: initial && initial.style === style && initial.budget === b ? initial.budgetFit : undefined,
      travelers,
      // Kishilar kamaysa — xonalar ham kishidan oshmaydi
      rooms: initial?.rooms !== undefined ? Math.min(initial.rooms, travelers) : undefined,
      arrival: arr || undefined,
      departure: dep || undefined,
      // Sanalar yoki manzil o'zgarsa — eski bronlar (boshqa sanalarga) endi "bron qilindi" emas; hujjatlar qoladi
      checked:
        initial && (initial.startDate !== startDate || initial.endDate !== endDate || initial.destination !== dest)
          ? initial.checked?.filter((k) => !k.startsWith('book:'))
          : initial?.checked,
      updatedAt: Date.now(),
    };
    onSave(!initial && auto && planCity ? planForBudget(trip, from) : trip);
  };

  return (
    <>
      {!initial && !preset && (
        <>
          <Text style={st.label}>{tr('Tayyor namunalar')}</Text>
          <View style={st.templates}>
            {TEMPLATES.map((tp) => (
              <Pressable key={tp.id} onPress={() => applyTemplate(tp)} style={st.template} accessibilityRole="button">
                <Text style={st.templateText}>
                  {tp.icon} {tr(tp.title)}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
      <Field label={tr('Sayohat nomi')} value={name} onChangeText={setName} placeholder={tr("Masalan: Yozgi ta'til")} error={errors.name} />
      {multi ? (
        <Text style={st.label}>{tr("Yo'nalish")}</Text>
      ) : (
        <>
          <Field
            label={tr('Manzil (shahar)')}
            value={destination}
            onChangeText={setDestination}
            placeholder={tr('Masalan: Istanbul')}
            error={errors.destination}
          />
          <CityHint destination={destination} />
        </>
      )}
      {(multi || (baseCity && baseCity.id !== UMRA_CITY)) && (
        <StopsEditor
          base={firstCity ?? baseCity ?? CITIES[0]}
          stops={stops}
          shown={shown}
          nights={nights}
          startDate={startDate}
          endDate={endDate}
          onChange={changeStops}
        />
      )}
      {errors.stops ? <Text style={st.error}>{errors.stops}</Text> : null}
      <Text style={st.label}>{tr('Sanalar')}</Text>
      <DateRangeCalendar
        destination={firstCity?.name ?? photoFor}
        start={startDate}
        end={endDate}
        minDate={initial ? undefined : todayISO()}
        onChange={(a, b) => {
          setStart(a);
          setEnd(b);
        }}
      />
      {errors.dates ? <Text style={st.error}>{errors.dates}</Text> : null}
      <FlightTimes
        arrival={arrival}
        departure={departure}
        onArrival={setArrival}
        onDeparture={setDeparture}
        arrivalLabel={tr('Yetib kelish (ixtiyoriy)')}
        departureLabel={tr('Ketish reysi (ixtiyoriy)')}
        arrivalDate={startDate || undefined}
        departureDate={endDate || undefined}
      />
      <Text style={st.timesHint}>{tr('Birinchi va oxirgi kun reja shu vaqtga moslanadi.')}</Text>
      <Text style={st.label}>{tr('Valyuta')}</Text>
      <View style={st.chips}>
        {CURRENCIES.map((c) => {
          const on = c.code === currency;
          return (
            <Pressable key={c.code} onPress={() => setCurrency(c.code)} style={[st.chip, on && st.chipOn]}>
              <Text style={[st.chipText, on && st.chipTextOn]}>{tr(c.label)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Field
        label={tr('Byudjet (ixtiyoriy), {currency}', { currency })}
        value={budget}
        onChangeText={setBudget}
        keyboardType="numeric"
        placeholder={currency === 'USD' ? '1 500' : currency === 'RUB' ? '120 000' : '15 000 000'}
        error={errors.budget}
      />
      <Text style={st.label}>{tr('Necha kishi')}</Text>
      <View style={st.people}>
        <Pressable
          onPress={() => setTravelers(Math.max(1, travelers - 1))}
          style={[st.peopleBtn, travelers <= 1 && { opacity: 0.35 }]}
          accessibilityRole="button"
          accessibilityLabel={tr('Kamaytirish')}
        >
          <Icon name="minus" size={18} color={colors.primary} />
        </Pressable>
        <Text style={st.peopleValue} accessibilityLabel={tr('{n} kishi', { n: travelers })}>
          {tr('{n} kishi', { n: travelers })}
        </Text>
        <Pressable
          onPress={() => setTravelers(Math.min(20, travelers + 1))}
          style={[st.peopleBtn, travelers >= 20 && { opacity: 0.35 }]}
          accessibilityRole="button"
          accessibilityLabel={tr("Ko'paytirish")}
        >
          <Icon name="plus" size={18} color={colors.primary} />
        </Pressable>
      </View>
      <Text style={st.label}>{tr('Sayohat uslubi')}</Text>
      <View style={st.styles}>
        {([1, 2, 3] as BudgetStyle[]).map((k) => {
          const info = STYLE_INFO[k];
          const active = style === k;
          return (
            <Pressable key={k} onPress={() => setStyle(k)} style={[st.styleBox, active && st.styleActive]}>
              <Text style={{ fontSize: 22 }}>{info.icon}</Text>
              <Text style={[st.styleName, active && { color: colors.primary }]}>{tr(info.label)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={st.styleHint}>{tr('{hint} — joylar va restoranlar shunga qarab tanlanadi.', { hint: tr(STYLE_INFO[style].hint) })}</Text>
      {!initial && (
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 14 }}>
          {tr("💡 Jomadon ro'yxati standart buyumlar bilan to'ldiriladi — keyin o'zgartirishingiz mumkin.")}
        </Text>
      )}
      {!initial && (
        <Text style={st.from}>{tr('✈️ Qayerdan: {name} — sozlamalarda o‘zgartiriladi', { name: tr(departureName(from)) })}</Text>
      )}
      {!initial && planCity && (
        <Pressable onPress={() => setAuto(!auto)} style={st.auto} accessibilityRole="checkbox" accessibilityState={{ checked: auto }}>
          <Icon name={auto ? 'check-square' : 'square'} size={20} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={st.autoTitle}>{tr('Rejani darhol tuzish')}</Text>
            <Text style={st.autoHint}>
              {tr("«Albatta ko'ring» joylar kunlarga bo'linadi, mehmonxona hududi tavsiya qilinadi. Keyin o'zgartirasiz.")}
            </Text>
            {budget.trim() ? (
              <Text style={st.autoHint}>{tr("💰 Byudjetga qarab: sig'sa — tanlangan uslubda, sig'masa — arzonroq reja tuziladi.")}</Text>
            ) : null}
          </View>
        </Pressable>
      )}
      <Button title={initial ? tr('Saqlash') : tr("Sayohat qo'shish")} onPress={submit} />
    </>
  );
}

/** Kiritilgan shahar Zento bazasida bor-yo'qligini ko'rsatadi */
function CityHint({ destination }: { destination: string }) {
  useI18n();
  if (destination.trim().length < 3) return null;
  const city = matchCity(destination);
  return city ? (
    <Text style={[st.hint, { color: colors.success }]}>
      {tr('✨ {flag} {name} uchun Zento har kunga tayyor reja taklif qiladi', { flag: city.flag, name: cityName(city) })}
    </Text>
  ) : (
    <Text style={st.hint}>
      {tr("Bu shahar hali bazada yo'q — rejani o'zingiz tuzasiz. Bazada: {v}.", { v: CITIES.map((c) => cityName(c)).join(', ') })}
    </Text>
  );
}

const st = StyleSheet.create({
  templates: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  template: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.primaryLight,
  },
  templateText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  from: { fontSize: 13, color: colors.muted, marginBottom: 12 },
  auto: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 14 },
  autoTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  autoHint: { fontSize: 12, color: colors.muted, marginTop: 2 },
  people: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  peopleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peopleValue: { minWidth: 80, textAlign: 'center', fontSize: 17, fontWeight: '800', color: colors.text },
  error: { color: colors.danger, fontSize: 13, marginTop: -8, marginBottom: 12 },
  timesHint: { color: colors.muted, fontSize: 12, marginTop: -6, marginBottom: 14 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FAFBFC',
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  chipTextOn: { color: colors.primary },
  hint: { fontSize: 13, color: colors.muted, marginTop: -6, marginBottom: 14, lineHeight: 18 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 8, fontWeight: '600' },
  styles: { flexDirection: 'row', gap: 8 },
  styleBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#FAFBFC',
  },
  styleActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  styleName: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 2 },
  styleHint: { fontSize: 13, color: colors.muted, marginTop: 8, marginBottom: 14 },
});

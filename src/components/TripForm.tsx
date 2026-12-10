import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trip } from '../types';
import { colors } from '../theme';
import { daysBetween, DEFAULT_PACKING, parseAmount, parseDate, normTime, todayISO, toISO, uid } from '../utils';
import { fitStops, tripCities } from '../stops';
import { CURRENCIES, CurrencyCode, normCurrency } from '../currency';
import DateRangeCalendar from './DateRangeCalendar';
import FlightTimes from './FlightTimes';
import { Button, Field, Icon, Sheet } from './ui';
import { matchCity, STYLE_INFO } from '../planner';
import { CITIES } from '../destinations/data';
import { BudgetStyle } from '../destinations/types';
import { tr, useI18n } from '../i18n';
import { cityName } from '../i18n/data';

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

  const submit = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = tr('Sayohat nomini kiriting');
    if (!destination.trim()) e.destination = tr('Manzilni kiriting');
    if (!parseDate(startDate) || !parseDate(endDate) || endDate < startDate) e.dates = tr('Kalendardan sanalarni tanlang');
    const b = budget.trim() ? parseAmount(budget) : 0;
    if (Number.isNaN(b) || b < 0) e.budget = tr('Raqam kiriting');
    // Vaqt bosib tanlanadi (har doim to'g'ri), eski yozuvlar ham shu ko'rinishga keltiriladi
    const arr = normTime(arrival);
    const dep = normTime(departure);
    setErrors(e);
    if (Object.keys(e).length) return;

    // Manzil boshqa shaharga o'zgarsa — eski shaharning bosqichlari, mehmonxonasi va reys narxi endi to'g'ri emas
    const dest = destination.trim();
    const newCity = matchCity(dest);
    const sameCity = !initial || initial.destination === dest || (!!newCity && tripCities(initial).some((c) => c.id === newCity.id));
    const reset: Partial<Trip> = sameCity
      ? // Sanalar o'zgarsa — bosqichlar kechalari yangi muddatga moslanadi
        { stops: fitStops(initial?.stops, Math.max(0, daysBetween(startDate, endDate))) }
      : {
          stops: undefined,
          hotelArea: undefined,
          hotelPrice: undefined,
          flightPrice: undefined,
          flightSource: undefined,
          flightId: undefined,
          flightLink: undefined,
          flightCheckedAt: undefined,
          flightFrom: undefined,
        };

    onSave({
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
    });
  };

  return (
    <>
      <Field label={tr('Sayohat nomi')} value={name} onChangeText={setName} placeholder={tr("Masalan: Yozgi ta'til")} error={errors.name} />
      <Field
        label={tr('Manzil (shahar)')}
        value={destination}
        onChangeText={setDestination}
        placeholder={tr('Masalan: Istanbul')}
        error={errors.destination}
      />
      <CityHint destination={destination} />
      <Text style={st.label}>{tr('Sanalar')}</Text>
      <DateRangeCalendar
        destination={photoFor}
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

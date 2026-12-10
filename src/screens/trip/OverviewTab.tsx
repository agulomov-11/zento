import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Icon } from '../../components/ui';
import { currencyInfo, fromUsd } from '../../currency';
import { City } from '../../destinations/types';
import { tr, useI18n } from '../../i18n';
import { areaName, countryName } from '../../i18n/data';
import { CountryInfo, tripCountries } from '../../countryInfo';
import { departureName } from '../../links';
import { BookingItem, bookingKey, DocItem, docKey, stayTitle, tripBookings, tripDocs } from '../../overview';
import { routeLabel } from '../../stops';
import { MODE_ICON } from '../../transfers';
import { STYLE_INFO } from '../../planner';
import { useLive } from '../../store/live';
import { useDepartureCode } from '../../store/settings';
import { colors } from '../../theme';
import { hotelStays, roomsOf, travelersOf, tripCost } from '../../tripCost';
import { Trip } from '../../types';
import { formatMoney, formatRange } from '../../utils';

type Props = { trip: Trip; city: City | null; days: string[]; onChange: (t: Trip) => void; onOpen: (tab: 'plan' | 'budget') => void };

const KIND_ICON: Record<BookingItem['kind'], string> = { ...MODE_ICON, hotel: '🏨' };

/**
 * Safarning umumiy sahifasi: qisqa xulosa (qayerdan-qayerga, shaharlar va kechalar, kishilar, jami narx),
 * hamma bronlar (aviabilet, mehmonxonalar, poyezd) havolasi bilan va hujjatlar ro'yxati — belgilab boriladi.
 */
export default function OverviewTab({ trip, city, days, onChange, onOpen }: Props) {
  useI18n();
  useLive();
  const from = useDepartureCode();
  const people = travelersOf(trip);
  const rooms = roomsOf(trip);
  const style = STYLE_INFO[trip.style ?? 2];
  const fit = trip.budgetFit;
  const cost = tripCost(trip, city, from);
  const step = currencyInfo(trip.currency).step;
  const money = (usd: number) => formatMoney(Math.round(fromUsd(usd, trip.currency) / step) * step, trip.currency);
  const bookings = tripBookings(trip, city, from);
  const docs = tripDocs(trip, city);
  const countries = tripCountries(trip, city);
  const checked = new Set(trip.checked ?? []);
  const toggle = (key: string) =>
    onChange({ ...trip, checked: checked.has(key) ? [...checked].filter((k) => k !== key) : [...checked, key] });

  const planned = days.filter((d) => trip.activities.some((a) => a.date === d)).length;
  const stays = city ? hotelStays(trip, city).filter((s) => s.nights > 0) : [];
  const stayText = stays
    .map((s) => {
      return `${stayTitle(s)}${s.area && stays.length === 1 ? ` · ${areaName(s.area)}` : ''} · ${tr('{n} kecha', { n: s.nights })}`;
    })
    .join(' → ');
  const booked = bookings.filter((b) => checked.has(bookingKey(b.id))).length;
  const ready = docs.filter((d) => checked.has(docKey(d.id))).length;
  const over = cost && trip.budget > 0 ? fromUsd(cost.total, trip.currency) - trip.budget : null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 12 }}>
      <Card>
        <Text style={st.title}>{tr('Safar xulosasi')}</Text>
        {city?.iata && city.iata !== from ? (
          <Line icon="✈️" text={`${departureName(from)} → ${routeLabel(trip)}`} sub={formatRange(trip.startDate, trip.endDate)} />
        ) : (
          <Line icon="📅" text={formatRange(trip.startDate, trip.endDate)} />
        )}
        {!!(trip.arrival || trip.departure) && (
          <Line
            icon="🕒"
            text={[
              trip.arrival ? tr('Yetib kelish {time}', { time: trip.arrival }) : '',
              trip.departure ? tr('Uchib ketish {time}', { time: trip.departure }) : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          />
        )}
        {!!stayText && <Line icon="🏨" text={stayText} />}
        <Line icon="👥" text={tr('{p} kishi, {r} xona', { p: people, r: rooms })} sub={`${style.icon} ${tr(style.label)}`} />
        <Line icon="🗓️" text={tr('Reja: {n} / {total} kun tayyor', { n: planned, total: days.length })} />

        {cost && (
          <View style={st.total}>
            <View style={st.totalRow}>
              <Text style={st.totalLabel}>{tr('Jami ({n} kishi)', { n: people })}</Text>
              <Text style={st.totalValue}>{money(cost.total)}</Text>
            </View>
            {people > 1 && (
              <View style={st.totalRow}>
                <Text style={st.muted}>{tr('Kishi boshiga')}</Text>
                <Text style={st.perValue}>{money(cost.perPerson)}</Text>
              </View>
            )}
            {over !== null && (
              <Text style={[st.budget, { color: over > 0 ? colors.danger : colors.success }]}>
                {over > 0
                  ? tr('Byudjetdan {money} oshadi', { money: formatMoney(over, trip.currency) })
                  : tr("Byudjetga sig'adi, {money} qoladi", { money: formatMoney(-over, trip.currency) })}
              </Text>
            )}
            {!!fit && (fit.chosen !== (trip.style ?? 2) || fit.removed > 0 || !fit.fits) && (
              <Text style={st.muted} testID="budget-fit">
                {[
                  fit.chosen !== (trip.style ?? 2)
                    ? tr('💰 Byudjetga moslab «{style}» uslubda tuzildi (siz «{chosen}» tanlagan edingiz).', {
                        style: tr(style.label),
                        chosen: tr(STYLE_INFO[fit.chosen].label),
                      })
                    : '',
                  fit.removed > 0 ? tr('Qimmat {n} ta pullik joy rejadan olib tashlandi.', { n: fit.removed }) : '',
                  fit.fits
                    ? ''
                    : tr("Asosiy xarajat — aviabilet va mehmonxona: kunlarni kamaytirish yoki sanalarni o'zgartirish arzonlashtiradi."),
                ]
                  .filter(Boolean)
                  .join(' ')}
              </Text>
            )}
          </View>
        )}
        <View style={st.buttons}>
          <Button title={tr('Kunlik reja')} variant="ghost" onPress={() => onOpen('plan')} style={{ flex: 1 }} />
          {cost && <Button title={tr('Narx tafsiloti')} variant="ghost" onPress={() => onOpen('budget')} style={{ flex: 1 }} />}
        </View>
      </Card>

      {bookings.length > 0 && (
        <Card>
          <View style={st.head}>
            <Text style={st.title}>{tr('Bronlar')}</Text>
            <Text style={st.count}>{tr('{n} / {total} bron qilindi', { n: booked, total: bookings.length })}</Text>
          </View>
          {bookings.map((b) => (
            <CheckRow
              key={b.id}
              done={checked.has(bookingKey(b.id))}
              onToggle={() => toggle(bookingKey(b.id))}
              doneLabel={tr('Bron qilindi')}
              icon={KIND_ICON[b.kind]}
              title={b.title}
              detail={b.detail}
              value={b.usd > 0 ? money(b.usd) : undefined}
              url={b.url}
            />
          ))}
          <Text style={st.hint}>{tr('Havolalar sanalar va kishilar soni bilan ochiladi. Bron qilgach ✓ belgilang.')}</Text>
        </Card>
      )}

      <Card>
        <View style={st.head}>
          <Text style={st.title}>{tr('Hujjatlar')}</Text>
          <Text style={st.count}>{tr('{n} / {total} tayyor', { n: ready, total: docs.length })}</Text>
        </View>
        {docs.map((d: DocItem) => (
          <CheckRow
            key={d.id}
            done={checked.has(docKey(d.id))}
            onToggle={() => toggle(docKey(d.id))}
            doneLabel={tr('Tayyor')}
            title={tr(d.title)}
            detail={tr(d.detail)}
            url={d.url}
          />
        ))}
      </Card>

      {countries.map((c) => (
        <CountryCard key={c.code} flag={c.city.flag} name={countryName(c.city)} visa={c.visa} info={c.info} />
      ))}
    </ScrollView>
  );
}

/** Davlat haqida bilish kerak: viza, valyuta, SIM, favqulodda raqamlar (bosilsa qo'ng'iroq), rozetka */
function CountryCard({ flag, name, visa, info }: { flag: string; name: string; visa: string; info: CountryInfo }) {
  return (
    <Card>
      <Text style={st.title}>{tr('{flag} {name}: bilish kerak', { flag, name })}</Text>
      {!!visa && <Line icon="🛂" text={tr(visa)} sub={tr('Pasport safar oxiridan keyin kamida 6 oy amal qilishi kerak.')} />}
      <Line icon="💵" text={`${tr('Valyuta')}: ${info.currency}`} sub={tr(info.money)} />
      <Line icon="📶" text={`${tr('SIM karta')}: ${info.sim}`} />
      <Line icon="🔌" text={`${tr('Rozetka')}: ${tr(info.plug)}`} />
      <View style={st.sos}>
        {info.emergency.map((e) => (
          <Pressable
            key={e.num}
            onPress={() => Linking.openURL(`tel:${e.num}`)}
            style={st.sosBtn}
            accessibilityRole="button"
            accessibilityLabel={`${tr(e.label)} ${e.num}`}
          >
            <Text style={st.sosNum}>{e.num}</Text>
            <Text style={st.sosLabel}>{tr(e.label)}</Text>
          </Pressable>
        ))}
      </View>
      {info.tips.map((t) => (
        <Text key={t} style={st.hint}>
          • {tr(t)}
        </Text>
      ))}
    </Card>
  );
}

function Line({ icon, text, sub }: { icon: string; text: string; sub?: string }) {
  return (
    <View style={st.line}>
      <Text style={st.lineIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={st.lineText}>{text}</Text>
        {!!sub && <Text style={st.muted}>{sub}</Text>}
      </View>
    </View>
  );
}

function CheckRow(p: {
  done: boolean;
  onToggle: () => void;
  doneLabel: string;
  icon?: string;
  title: string;
  detail: string;
  value?: string;
  url?: string;
}) {
  const body = (
    <View style={{ flex: 1 }}>
      <Text style={[st.rowTitle, p.done && st.doneText, !!p.url && !p.done && { color: colors.primary }]}>{p.title}</Text>
      {!!p.detail && <Text style={st.rowDetail}>{p.detail}</Text>}
      {!!p.value && <Text style={st.value}>{p.value}</Text>}
    </View>
  );
  return (
    <View style={st.row}>
      <Pressable
        onPress={p.onToggle}
        hitSlop={8}
        style={[st.check, p.done && st.checkOn]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: p.done }}
        accessibilityLabel={`${p.doneLabel}: ${p.title}`}
      >
        {p.done && <Icon name="check" size={14} color="#fff" />}
      </Pressable>
      {!!p.icon && <Text style={st.rowIcon}>{p.icon}</Text>}
      {p.url ? (
        <Pressable onPress={() => Linking.openURL(p.url!)} style={st.link} accessibilityRole="link" accessibilityLabel={p.title}>
          {body}
          <Icon name="external-link" size={14} color={colors.primary} />
        </Pressable>
      ) : (
        body
      )}
    </View>
  );
}

const st = StyleSheet.create({
  sos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 6 },
  sosBtn: { backgroundColor: '#FDECEC', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center' },
  sosNum: { fontSize: 16, fontWeight: '800', color: colors.danger },
  sosLabel: { fontSize: 11, color: colors.danger },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  count: { fontSize: 13, color: colors.muted, fontWeight: '600' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  lineIcon: { fontSize: 18, width: 26, textAlign: 'center' },
  lineText: { flexShrink: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  muted: { fontSize: 14, color: colors.muted },
  total: { marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border, gap: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { fontSize: 16, fontWeight: '800', color: colors.text },
  totalValue: { fontSize: 20, fontWeight: '800', color: colors.primary },
  perValue: { fontSize: 15, fontWeight: '700', color: colors.text },
  budget: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  check: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.success, borderColor: colors.success },
  rowIcon: { fontSize: 18 },
  link: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  doneText: { color: colors.muted, textDecorationLine: 'line-through' },
  rowDetail: { fontSize: 12, color: colors.muted, marginTop: 2 },
  value: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: 4 },
  hint: { fontSize: 12, color: colors.muted, marginTop: 10, lineHeight: 17 },
});

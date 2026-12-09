import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import CityImage from './CityImage';
import { Icon } from './ui';
import { colors } from '../theme';
import { daysBetween, parseDate, toISO } from '../utils';
import { tr, tk, useI18n } from '../i18n';

export const MONTHS = [
  tk('Yanvar'),
  tk('Fevral'),
  tk('Mart'),
  tk('Aprel'),
  tk('May'),
  tk('Iyun'),
  tk('Iyul'),
  tk('Avgust'),
  tk('Sentabr'),
  tk('Oktabr'),
  tk('Noyabr'),
  tk('Dekabr'),
];
const MONTHS_SHORT = [
  tk('yan'),
  tk('fev'),
  tk('mar'),
  tk('apr'),
  tk('may'),
  tk('iyn'),
  tk('iyl'),
  tk('avg'),
  tk('sen'),
  tk('okt'),
  tk('noy'),
  tk('dek'),
];
export const WEEK = [tk('Du'), tk('Se'), tk('Ch'), tk('Pa'), tk('Ju'), tk('Sh'), tk('Ya')];
const WEEK_LONG = [tk('Yakshanba'), tk('Dushanba'), tk('Seshanba'), tk('Chorshanba'), tk('Payshanba'), tk('Juma'), tk('Shanba')];

type Props = {
  /** Rasm uchun manzil */
  destination: string;
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  /** Bundan oldingi kunlarni tanlab bo'lmaydi (YYYY-MM-DD) */
  minDate?: string;
};

/** Sayohat sanalari: manzil rasmi ustida kalendar, boshlanish va tugash kuni tanlanadi */
export default function DateRangeCalendar({ destination, start, end, onChange, minDate }: Props) {
  useI18n();
  const startD = parseDate(start);
  const [month, setMonth] = useState(() => {
    const d = startD ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [picking, setPicking] = useState<'start' | 'end'>('start');

  const cells = useMemo(() => {
    const y = month.getFullYear();
    const m = month.getMonth();
    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    const count = new Date(y, m + 1, 0).getDate();
    const out: (string | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= count; d++) out.push(toISO(new Date(y, m, d)));
    while (out.length % 7) out.push(null);
    return out;
  }, [month]);

  const tap = (d: string) => {
    if (picking === 'start' || d < start) {
      onChange(d, d);
      setPicking('end');
    } else {
      onChange(start, d);
      setPicking('start');
    }
  };

  const shift = (n: number) => setMonth((p) => new Date(p.getFullYear(), p.getMonth() + n, 1));
  const minMonth = minDate ? parseDate(minDate) : null;
  const canPrev = !minMonth || month > new Date(minMonth.getFullYear(), minMonth.getMonth(), 1);
  const days = daysBetween(start, end) + 1;

  return (
    <CityImage destination={destination} style={st.box}>
      <View style={st.overlay} pointerEvents="none" />
      <View style={st.head}>
        <DateBlock label={tr('Ketish')} iso={start} active={picking === 'start'} />
        <View style={st.headMid}>
          <Icon name="arrow-right" size={16} color="#fff" />
          <Text style={st.nights}>{days > 0 ? `${days} kun` : ''}</Text>
        </View>
        <DateBlock label={tr('Qaytish')} iso={end} active={picking === 'end'} alignEnd />
      </View>

      <View style={st.monthRow}>
        <Pressable
          onPress={() => canPrev && shift(-1)}
          hitSlop={10}
          style={[st.nav, !canPrev && { opacity: 0.35 }]}
          accessibilityLabel={tr('Oldingi oy')}
        >
          <Icon name="chevron-left" size={18} color="#fff" />
        </Pressable>
        <Text style={st.month}>
          {tr(MONTHS[month.getMonth()])} {month.getFullYear()}
        </Text>
        <Pressable onPress={() => shift(1)} hitSlop={10} style={st.nav} accessibilityLabel={tr('Keyingi oy')}>
          <Icon name="chevron-right" size={18} color="#fff" />
        </Pressable>
      </View>

      <View style={st.grid}>
        {WEEK.map((w) => (
          <Text key={w} style={st.week}>
            {tr(w)}
          </Text>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={st.cell} />;
          const disabled = !!minDate && d < minDate;
          const isStart = d === start;
          const isEnd = d === end;
          const inRange = d > start && d < end;
          const edge = isStart || isEnd;
          const col = i % 7;
          return (
            <Pressable key={d} disabled={disabled} onPress={() => tap(d)} style={st.cell} accessibilityLabel={d}>
              {(inRange || (edge && start !== end)) && (
                <View
                  style={[
                    st.band,
                    isStart && { left: '50%' },
                    isEnd && { right: '50%' },
                    col === 0 && !isStart && st.bandRowStart,
                    col === 6 && !isEnd && st.bandRowEnd,
                  ]}
                />
              )}
              <View style={[st.dayDot, edge && st.dayDotOn]}>
                <Text style={[st.day, disabled && st.dayOff, edge && st.dayOn]}>{Number(d.slice(8))}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={st.hint}>{picking === 'start' ? tr('Ketish kunini tanlang') : tr('Endi qaytish kunini tanlang')}</Text>
    </CityImage>
  );
}

function DateBlock({ label, iso, active, alignEnd }: { label: string; iso: string; active: boolean; alignEnd?: boolean }) {
  const d = parseDate(iso);
  return (
    <View style={[st.dateBlock, active && st.dateBlockOn, alignEnd && { alignItems: 'flex-end' }]}>
      <Text style={st.dateLabel}>{label}</Text>
      <Text style={st.dateBig}>{d ? `${d.getDate()} ${tr(MONTHS_SHORT[d.getMonth()])}` : '—'}</Text>
      <Text style={st.dateSub}>{d ? tr(WEEK_LONG[d.getDay()]) : ''}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  box: { borderRadius: 24, padding: 12, marginBottom: 14, overflow: 'hidden' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,18,56,0.58)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headMid: { alignItems: 'center', gap: 2, width: 54 },
  nights: { color: '#fff', fontSize: 11, fontWeight: '800' },
  dateBlock: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1.5, borderColor: 'transparent' },
  dateBlockOn: { borderColor: 'rgba(255,255,255,0.75)', backgroundColor: 'rgba(255,255,255,0.12)' },
  dateLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  dateBig: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 1 },
  dateSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, marginBottom: 4 },
  nav: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: { color: '#fff', fontSize: 16, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  week: { width: '14.2857%', textAlign: 'center', color: 'rgba(255,255,255,0.65)', fontSize: 12, fontWeight: '700', paddingVertical: 6 },
  cell: { width: '14.2857%', height: 40, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', top: 4, bottom: 4, left: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.2)' },
  bandRowStart: { borderTopLeftRadius: 16, borderBottomLeftRadius: 16 },
  bandRowEnd: { borderTopRightRadius: 16, borderBottomRightRadius: 16 },
  dayDot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  dayDotOn: { backgroundColor: '#fff' },
  day: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dayOff: { color: 'rgba(255,255,255,0.3)' },
  dayOn: { color: colors.primary, fontWeight: '800' },
  hint: { color: 'rgba(255,255,255,0.85)', fontSize: 12, textAlign: 'center', marginTop: 6 },
});

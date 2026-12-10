import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CITIES } from '../destinations/data';
import { City } from '../destinations/types';
import { usePrice } from '../currency';
import { daysNeeded, splitNights, stopDaysNeeded, tripDaysNeeded } from '../daysNeeded';
import { tr, useI18n } from '../i18n';
import { cityName } from '../i18n/data';
import { formatMin } from '../route';
import { addStop, moveStop, removeStop, stopRanges } from '../stops';
import { colors } from '../theme';
import { MODE_ICON, MODE_LABEL, transferOptions } from '../transfers';
import { Stop } from '../types';
import { UMRA_CITY } from '../umra';
import { formatRange } from '../utils';
import { Icon, IconName } from './ui';

type Props = {
  /** Asosiy shahar (manzil maydonidan) — yo'nalish shundan boshlanadi */
  base: City;
  /** Bosqichlar (2 tadan kam bo'lsa — bitta shahar) */
  stops: Stop[];
  /** Kechalar jami safar kechalariga moslangan holda (ko'rsatish uchun) */
  shown: Stop[] | null;
  nights: number;
  startDate: string;
  endDate: string;
  onChange: (stops: Stop[]) => void;
};

/**
 * Safar formasida yo'nalish: bir nechta shahar, har biriga necha kecha, tartibi va shaharlar orasidagi yo'l.
 * Oxirgi shahar qolgan kechalarni oladi — jami har doim safar muddatiga teng.
 */
export default function StopsEditor({ base, stops, shown, nights, startDate, endDate, onChange }: Props) {
  useI18n();
  const formatUsd = usePrice();
  const [picking, setPicking] = useState(false);
  const multi = stops.length >= 2;
  const list = multi ? stops : [{ city: base.id, nights }];
  const used = new Set(list.map((s) => s.city));
  const addable = CITIES.filter((c) => c.id !== UMRA_CITY && !used.has(c.id));
  const ranges = shown ? stopRanges({ startDate, endDate, stops: shown }) : [];
  const need = multi ? tripDaysNeeded(stops) : daysNeeded(base);
  const split = multi ? splitNights(stops, nights) : stops;
  const canSplit = multi && nights >= stops.length && split.some((s, i) => s.nights !== (shown?.[i]?.nights ?? stops[i].nights));

  const pick = (id: string) => {
    onChange(splitNights(addStop(list, id, nights), nights));
    setPicking(false);
  };
  const setNights = (i: number, n: number) => onChange(stops.map((s, k) => (k === i ? { ...s, nights: n } : s)));
  const cycle = (i: number) => {
    const opts = transferOptions(stops[i - 1], stops[i]);
    if (opts.length < 2) return;
    const cur = opts.findIndex((o) => o.mode === stops[i].transfer);
    const next = opts[(Math.max(0, cur) + 1) % opts.length];
    onChange(stops.map((s, k) => (k === i ? { ...s, transfer: next.mode } : s)));
  };

  return (
    <View style={st.box}>
      {multi &&
        stops.map((s, i) => {
          const c = CITIES.find((x) => x.id === s.city);
          const last = i === stops.length - 1;
          const n = shown?.[i]?.nights ?? s.nights;
          const opts = i > 0 ? transferOptions(stops[i - 1], s) : [];
          const way = opts.find((o) => o.mode === s.transfer) ?? opts[0];
          const d = stopDaysNeeded(s);
          return (
            <View key={`${s.city}-${i}`}>
              {way && (
                <Pressable onPress={() => cycle(i)} style={st.way} accessibilityRole="button" disabled={opts.length < 2}>
                  <Text style={st.wayText} numberOfLines={1}>
                    {MODE_ICON[way.mode]} {way.name ? tr(way.name) : tr(MODE_LABEL[way.mode])} · ~{formatMin(way.min)} ·{' '}
                    {formatUsd(way.usd)}
                    {way.estimate ? ` · ${tr('taxminiy')}` : ''}
                  </Text>
                  {opts.length > 1 && <Icon name="repeat" size={13} color={colors.primary} />}
                </Pressable>
              )}
              <View style={st.row}>
                <View style={st.num}>
                  <Text style={st.numText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={st.name} numberOfLines={1}>
                    {c ? `${c.flag} ${cityName(c)}` : s.city}
                  </Text>
                  <Text style={st.meta}>
                    {tr('{n} kecha', { n })}
                    {ranges[i] ? ` · ${formatRange(ranges[i].start, ranges[i].end)}` : ''}
                  </Text>
                  {d && (
                    <Text style={[st.need, n < d.min && st.short]}>
                      {n < d.min ? tr('Kam: kamida {min} kun kerak', { min: d.min }) : tr('Qulay: {comfy} kun', { comfy: d.comfy })}
                    </Text>
                  )}
                </View>
                {!last && (
                  <>
                    <Round icon="minus" label={tr('Kamaytirish')} disabled={s.nights <= 1} onPress={() => setNights(i, s.nights - 1)} />
                    <Round
                      icon="plus"
                      label={tr("Ko'paytirish")}
                      disabled={n >= nights - (stops.length - 1)}
                      onPress={() => setNights(i, n + 1)}
                    />
                  </>
                )}
                <Round icon="arrow-up" label={tr('Yuqoriga')} disabled={i === 0} onPress={() => onChange(moveStop(stops, i, -1))} />
                <Round icon="x" label={tr('Olib tashlash')} onPress={() => onChange(removeStop(stops, i))} />
              </View>
            </View>
          );
        })}
      {multi && !shown && (
        <Text style={st.error}>{tr("Har shaharga kamida 1 kecha kerak: kunlarni ko'paytiring yoki shaharni olib tashlang.")}</Text>
      )}
      <Text style={[st.hint, nights < need.min && st.short]} testID="days-needed">
        {tr('Necha kun yetadi: kamida {min}, qulay {comfy} kun', need)}
        {nights < need.min ? ` — ${tr('shoshilinch bo‘ladi')}` : ''}
      </Text>
      {canSplit && (
        <Pressable onPress={() => onChange(split)} style={st.add} accessibilityRole="button">
          <Icon name="sliders" size={16} color={colors.primary} />
          <Text style={st.addText}>{tr("Kunlarni shaharlarga o'zi bo'lish")}</Text>
        </Pressable>
      )}
      {multi && <Text style={st.hint}>{tr("Oxirgi shahar qolgan kechalarni oladi. Yo'l turini bosib almashtiring.")}</Text>}

      {picking ? (
        <View style={st.chips}>
          {addable.map((c) => (
            <Pressable key={c.id} onPress={() => pick(c.id)} style={st.chip} accessibilityRole="button">
              <Text style={st.chipText}>
                {c.flag} {cityName(c)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        nights >= 2 && (
          <Pressable onPress={() => setPicking(true)} style={st.add} accessibilityRole="button">
            <Icon name="plus-circle" size={16} color={colors.primary} />
            <Text style={st.addText}>{multi ? tr("Yana shahar qo'shish") : tr("Bir nechta shahar: yana shahar qo'shish")}</Text>
          </Pressable>
        )
      )}
    </View>
  );
}

function Round({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      style={[st.round, disabled && { opacity: 0.3 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Icon name={icon} size={15} color={colors.primary} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  box: { marginTop: -4, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  num: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 1 },
  round: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  way: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 11,
    paddingLeft: 21,
    paddingVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: colors.border,
  },
  wayText: { flex: 1, fontSize: 12, color: colors.muted },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  addText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#fff',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  hint: { fontSize: 12, color: colors.muted, marginTop: 4 },
  need: { fontSize: 11, color: colors.muted, marginTop: 1 },
  short: { color: colors.danger },
  error: { fontSize: 13, color: colors.danger, marginTop: 4 },
});

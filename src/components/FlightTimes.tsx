import React, { useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { tr, useI18n } from '../i18n';
import { colors } from '../theme';
import { Icon, IconName } from './ui';

type Props = {
  arrival: string;
  departure: string;
  onArrival: (v: string) => void;
  onDeparture: (v: string) => void;
  arrivalLabel: string;
  departureLabel: string;
};

const pad = (n: number) => String(n).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, h) => pad(h));
/** Daqiqa — 5 tadan: reys vaqtlari odatda shunday (15:35, 08:40) */
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));
/** Vaqt hali tanlanmagan bo'lsa baraban shu yerda turadi */
const DEFAULT = '12:00';

/** "14:37" → [14, 7] (daqiqa yaqin 5 ga yaxlitlanadi) */
export function wheelIndex(v: string): [number, number] {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v) ?? /^(\d{1,2}):(\d{2})$/.exec(DEFAULT) ?? ['', '12', '00'];
  const h = Math.min(23, Number(m[1]));
  const min = Math.min(11, Math.round(Number(m[2]) / 5));
  return [h, min];
}

/**
 * Uchib kelish va ketish vaqti — yozmasdan tanlanadi: maydon bosilsa soat va daqiqa barabani ochiladi.
 * Barabanni aylantirish (yoki raqamni bosish) vaqtni darhol yozadi.
 */
export default function FlightTimes({ arrival, departure, onArrival, onDeparture, arrivalLabel, departureLabel }: Props) {
  useI18n();
  const [open, setOpen] = useState<'arr' | 'dep' | null>(null);
  const label = open === 'arr' ? arrivalLabel : departureLabel;
  const value = open === 'arr' ? arrival : departure;
  const set = open === 'arr' ? onArrival : onDeparture;
  const [h, m] = wheelIndex(value);
  const toggle = (which: 'arr' | 'dep') => setOpen(open === which ? null : which);

  return (
    <View style={{ marginBottom: 8 }}>
      <View style={st.row}>
        <TimeBox label={arrivalLabel} icon="log-in" value={arrival} active={open === 'arr'} onPress={() => toggle('arr')} />
        <TimeBox label={departureLabel} icon="log-out" value={departure} active={open === 'dep'} onPress={() => toggle('dep')} />
      </View>
      {open && (
        <View style={st.panel}>
          <View style={st.wheels}>
            {/* Tanlangan qator belgisi barabanlar ortida turadi */}
            <View style={st.band} pointerEvents="none" />
            <Wheel
              key={`${open}-h`}
              items={HOURS}
              index={h}
              label={`${label}: ${tr('Soat')}`}
              onChange={(i) => set(`${HOURS[i]}:${MINUTES[m]}`)}
            />
            <Text style={st.colon}>:</Text>
            <Wheel
              key={`${open}-m`}
              items={MINUTES}
              index={m}
              label={`${label}: ${tr('Daqiqa')}`}
              onChange={(i) => set(`${HOURS[h]}:${MINUTES[i]}`)}
            />
          </View>
          <View style={st.actions}>
            <Pressable
              onPress={() => {
                set('');
                setOpen(null);
              }}
              hitSlop={8}
            >
              <Text style={st.link}>{tr('Bilmayman')}</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                // Aylantirmasdan "Tayyor" bosilsa — barabandagi vaqt qabul qilinadi
                if (!value) set(`${HOURS[h]}:${MINUTES[m]}`);
                setOpen(null);
              }}
              hitSlop={8}
              style={st.done}
            >
              <Text style={st.doneText}>{tr('Tayyor')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const ITEM = 44;
const VISIBLE = 5; // toq son: o'rtadagisi tanlangan
const PAD = ((VISIBLE - 1) / 2) * ITEM;

/** Bitta baraban ustuni. Qo'yib yuborilgach eng yaqin qatorga o'tirib oladi (telefonda ham, brauzerda ham). */
function Wheel({ items, index, label, onChange }: { items: string[]; index: number; label: string; onChange: (i: number) => void }) {
  const ref = useRef<ScrollViewInstance>(null);
  const y = useRef(index * ITEM);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Aylantirish paytida o'rtadagi raqam (ajratib ko'rsatish uchun)
  const [center, setCenter] = useState(index);
  const clamp = (i: number) => Math.max(0, Math.min(items.length - 1, i));

  // Qiymat tashqaridan o'zgarsa (yoki birinchi ochilganda) — barabanni o'sha joyga buradi
  useEffect(() => {
    if (Math.round(y.current / ITEM) !== index) {
      y.current = index * ITEM;
      ref.current?.scrollTo({ y: index * ITEM, animated: false });
    }
  }, [index]);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const pick = (i: number) => {
    const at = clamp(i);
    y.current = at * ITEM;
    setCenter(at);
    ref.current?.scrollTo({ y: at * ITEM, animated: true });
    if (at !== index) onChange(at);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    y.current = e.nativeEvent.contentOffset.y;
    const i = clamp(Math.round(y.current / ITEM));
    if (i !== center) setCenter(i);
    // Harakat to'xtagach — eng yaqin qatorga
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const at = clamp(Math.round(y.current / ITEM));
      if (Math.abs(y.current - at * ITEM) > 1) ref.current?.scrollTo({ y: at * ITEM, animated: true });
      if (at !== index) onChange(at);
    }, 140);
  };

  return (
    <View
      style={st.wheel}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: items[index] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => pick(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
    >
      <ScrollView
        ref={ref}
        onLayout={() => ref.current?.scrollTo({ y: index * ITEM, animated: false })}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={ITEM}
        decelerationRate="fast"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: PAD }}
      >
        {items.map((v, i) => {
          const d = Math.abs(i - center);
          return (
            <Pressable key={v} onPress={() => pick(i)} style={st.item}>
              <Text style={[st.itemText, d === 0 ? st.itemOn : { opacity: d === 1 ? 0.55 : 0.25 }]}>{v}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function TimeBox({
  label,
  icon,
  value,
  active,
  onPress,
}: {
  label: string;
  icon: IconName;
  value: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={st.label} numberOfLines={1}>
        {label}
      </Text>
      <Pressable onPress={onPress} style={[st.box, active && st.boxOn]} accessibilityRole="button" accessibilityLabel={label}>
        <Icon name={icon} size={18} color={value ? colors.primary : colors.muted} />
        <Text style={[st.boxText, !value && { color: '#A0AEB5' }]}>{value || tr('Tanlang')}</Text>
        <Icon name={active ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  label: { fontSize: 13, color: colors.muted, marginBottom: 6, fontWeight: '600' },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 13,
    backgroundColor: colors.bg,
  },
  boxOn: { borderColor: colors.primary, borderWidth: 1.5, backgroundColor: '#fff' },
  boxText: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  panel: { marginTop: 10, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border, padding: 12 },
  wheels: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', height: ITEM * VISIBLE },
  band: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: PAD,
    height: ITEM,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  wheel: { width: 76, height: ITEM * VISIBLE },
  colon: { fontSize: 26, fontWeight: '800', color: colors.primary, marginHorizontal: 6, marginBottom: 4 },
  item: { height: ITEM, alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 22, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  itemOn: { fontSize: 26, fontWeight: '800', color: colors.primary },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  link: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  done: { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 9 },
  doneText: { fontSize: 14, color: '#fff', fontWeight: '800' },
});

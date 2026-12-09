import React, { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
  type TextInputInstance,
} from 'react-native';
import { MONTHS, WEEK } from './DateRangeCalendar';
import { Icon } from './ui';
import { tr, useI18n } from '../i18n';
import { colors, noOutline } from '../theme';
import { formatDate, parseDate, toISO } from '../utils';

const pad = (n: number) => String(n).padStart(2, '0');

/** "9:07" → [9, 7]; bo'sh yoki noto'g'ri bo'lsa — null */
export function parseTime(v: string): [number, number] | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h <= 23 && min <= 59 ? [h, min] : null;
}

export const formatTime = (h: number, m: number) => `${pad(h)}:${pad(m)}`;

/**
 * Siferblatdagi nuqta → qiymat. Soat: tashqi halqa 0–11, ichki halqa 12–23 (24 soatlik).
 * Daqiqa: bitta halqa, 0–59. (x, y) — siferblat chap-yuqori burchagidan, size — diametri.
 */
export function dialValue(x: number, y: number, size: number, mode: 'hour' | 'minute'): number {
  const c = size / 2;
  const dx = x - c;
  const dy = y - c;
  // 12 soat yo'nalishidan soat mili bo'yicha burchak, 0..360
  const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
  if (mode === 'minute') return Math.round(deg / 6) % 60;
  const i = Math.round(deg / 30) % 12;
  const { outer, inner } = radii(size);
  return Math.hypot(dx, dy) < (outer + inner) / 2 ? i + 12 : i;
}

const radii = (size: number) => ({ outer: size / 2 - 26, inner: size / 2 - 66 });

export type TimeTarget = {
  key: string;
  /** Ochiladigan ro'yxatdagi nomi: "Yetib kelish", "Uchib ketish" */
  label: string;
  value: string;
  /** Qaysi kun (faqat ko'rsatiladi, agar dates berilmagan bo'lsa) */
  date?: string;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  /** Bir yoki bir necha vaqt (masalan, kelish va ketish — tepadagi ro'yxatdan almashtiriladi) */
  targets: TimeTarget[];
  initialKey?: string;
  /** OK bosilganda: har bir vaqt (bo'sh — tozalangan) va tanlangan sana */
  onConfirm: (values: Record<string, string>, date?: string) => void;
  /** Sanani almashtirish mumkin bo'lgan kunlar (masalan, safar kunlari) */
  dates?: string[];
  /** Vaqtni tozalash ("Bilmayman") tugmasi */
  clearLabel?: string;
};

/**
 * Vaqt tanlash oynasi: katta soat:daqiqa, 24 soatlik siferblat (bosib yoki surib),
 * ostida sana qatori (bosilsa — kalendar) va ⌨ — raqam bilan yozish rejimi.
 */
export default function TimePicker(props: Props) {
  return (
    <Modal visible={props.visible} transparent animationType="fade" onRequestClose={props.onClose}>
      {props.visible && <PickerBody {...props} />}
    </Modal>
  );
}

function PickerBody({ onClose, targets, initialKey, onConfirm, dates, clearLabel }: Props) {
  useI18n();
  const { width } = useWindowDimensions();
  const dial = Math.min(272, width - 96);
  const [key, setKey] = useState(initialKey ?? targets[0]?.key);
  const [drafts, setDrafts] = useState<Record<string, string>>(() => Object.fromEntries(targets.map((t) => [t.key, t.value])));
  const target = targets.find((t) => t.key === key) ?? targets[0];
  const [h, m] = parseTime(drafts[key] ?? '') ?? [12, 0];
  const [unit, setUnit] = useState<'hour' | 'minute'>('hour');
  const [typing, setTyping] = useState(false);
  const [menu, setMenu] = useState(false);
  const [date, setDate] = useState(dates ? target.date : undefined);
  const [calendar, setCalendar] = useState(false);

  const set = (hh: number, mm: number) => setDrafts((d) => ({ ...d, [key]: formatTime(hh, mm) }));
  const shownDate = dates ? date : target.date;
  const dayIndex = dates && date ? dates.indexOf(date) : -1;

  const ok = () => {
    // Siferblatga tegmasdan OK — ko'rinib turgan vaqt qabul qilinadi
    const out = { ...drafts, [key]: drafts[key] || formatTime(h, m) };
    onConfirm(out, dates ? date : undefined);
  };

  if (calendar && dates && date) {
    return (
      <Backdrop onClose={onClose}>
        <DateGrid
          value={date}
          dates={dates}
          onCancel={() => setCalendar(false)}
          onPick={(d) => {
            setDate(d);
            setCalendar(false);
          }}
        />
      </Backdrop>
    );
  }

  return (
    <Backdrop onClose={onClose}>
      <View style={st.card}>
        {targets.length > 1 ? (
          <View style={{ alignItems: 'center', zIndex: 2 }}>
            <Pressable onPress={() => setMenu(!menu)} style={st.modeBtn} accessibilityRole="button">
              <Text style={st.modeText}>{target.label}</Text>
              <Icon name={menu ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
            </Pressable>
            {menu && (
              <View style={st.menu}>
                {targets.map((t) => (
                  <Pressable
                    key={t.key}
                    onPress={() => {
                      setKey(t.key);
                      setUnit('hour');
                      setMenu(false);
                    }}
                    style={[st.menuItem, t.key === key && { backgroundColor: colors.primaryLight }]}
                    accessibilityRole="menuitem"
                  >
                    <Text style={[st.menuText, t.key === key && { color: colors.primary }]}>{t.label}</Text>
                    <Text style={st.menuValue}>{drafts[t.key] || '—'}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        ) : (
          <Text style={st.title}>{target.label}</Text>
        )}

        {typing ? (
          <TypeInput key={key} h={drafts[key] ? h : null} m={drafts[key] ? m : null} onChange={set} />
        ) : (
          <>
            <View style={st.digits}>
              <Pressable
                onPress={() => setUnit('hour')}
                style={[st.digit, unit === 'hour' && st.digitOn]}
                accessibilityRole="button"
                accessibilityLabel={tr('Soat')}
              >
                <Text style={[st.digitText, unit === 'hour' && st.digitTextOn]}>{pad(h)}</Text>
              </Pressable>
              <Text style={st.colon}>:</Text>
              <Pressable
                onPress={() => setUnit('minute')}
                style={[st.digit, unit === 'minute' && st.digitOn]}
                accessibilityRole="button"
                accessibilityLabel={tr('Daqiqa')}
              >
                <Text style={[st.digitText, unit === 'minute' && st.digitTextOn]}>{pad(m)}</Text>
              </Pressable>
            </View>
            <Dial
              size={dial}
              unit={unit}
              value={unit === 'hour' ? h : m}
              onChange={(v) => (unit === 'hour' ? set(v, m) : set(h, v))}
              onRelease={() => unit === 'hour' && setUnit('minute')}
            />
          </>
        )}

        {shownDate ? (
          <View style={st.dateRow}>
            {dates ? (
              <Pressable
                onPress={() => dayIndex > 0 && setDate(dates[dayIndex - 1])}
                hitSlop={10}
                style={{ opacity: dayIndex > 0 ? 1 : 0.25 }}
                accessibilityLabel={tr('Oldingi kun')}
              >
                <Icon name="chevron-left" size={22} color={colors.text} />
              </Pressable>
            ) : (
              <View style={{ width: 22 }} />
            )}
            <Pressable onPress={() => dates && setCalendar(true)} disabled={!dates} accessibilityRole={dates ? 'button' : undefined}>
              <Text style={st.dateText}>{formatDate(shownDate, true)}</Text>
            </Pressable>
            {dates ? (
              <Pressable
                onPress={() => dayIndex < dates.length - 1 && setDate(dates[dayIndex + 1])}
                hitSlop={10}
                style={{ opacity: dayIndex < dates.length - 1 ? 1 : 0.25 }}
                accessibilityLabel={tr('Keyingi kun')}
              >
                <Icon name="chevron-right" size={22} color={colors.text} />
              </Pressable>
            ) : (
              <View style={{ width: 22 }} />
            )}
          </View>
        ) : null}

        <View style={st.actions}>
          <Pressable
            onPress={() => setTyping(!typing)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={typing ? tr('Siferblat') : tr('Klaviatura')}
          >
            {typing ? <Icon name="clock" size={24} color={colors.text} /> : <KeyboardGlyph />}
          </Pressable>
          <View style={st.buttons}>
            {clearLabel ? (
              <Pressable onPress={() => onConfirm({ ...drafts, [key]: '' }, dates ? date : undefined)} hitSlop={8}>
                <Text style={[st.action, { color: colors.muted }]}>{clearLabel}</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={onClose} hitSlop={8}>
              <Text style={st.action}>{tr('Bekor qilish')}</Text>
            </Pressable>
            <Pressable onPress={ok} hitSlop={8} style={st.okBtn} accessibilityRole="button">
              <Text style={st.okText}>OK</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Backdrop>
  );
}

/** Klaviatura belgisi (Feather to'plamida yo'q): ramka ichida tugmachalar */
function KeyboardGlyph() {
  const key = (w = 3) => <View style={{ width: w, height: 3, borderRadius: 1, backgroundColor: colors.text }} />;
  return (
    <View style={st.kbd}>
      <View style={st.kbdRow}>
        {key()}
        {key()}
        {key()}
        {key()}
        {key()}
      </View>
      <View style={st.kbdRow}>
        {key()}
        {key()}
        {key()}
        {key()}
        {key()}
      </View>
      <View style={st.kbdRow}>{key(13)}</View>
    </View>
  );
}

function Backdrop({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <View style={st.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={tr('Yopish')} />
      {children}
    </View>
  );
}

/** 24 soatlik siferblat: bosish yoki barmoqni surish bilan tanlanadi */
function Dial({
  size,
  unit,
  value,
  onChange,
  onRelease,
}: {
  size: number;
  unit: 'hour' | 'minute';
  value: number;
  onChange: (v: number) => void;
  onRelease: () => void;
}) {
  const { outer, inner } = radii(size);
  const pick = (e: GestureResponderEvent) => onChange(dialValue(e.nativeEvent.locationX, e.nativeEvent.locationY, size, unit));
  const at = (i: number, r: number, of: number) => {
    const a = (i / of) * 2 * Math.PI;
    return { left: size / 2 + r * Math.sin(a) - 20, top: size / 2 - r * Math.cos(a) - 20 };
  };
  const labels =
    unit === 'hour'
      ? [
          ...Array.from({ length: 12 }, (_, i) => ({ v: i, pos: at(i, outer, 12), small: false })),
          ...Array.from({ length: 12 }, (_, i) => ({ v: i + 12, pos: at(i, inner, 12), small: true })),
        ]
      : Array.from({ length: 12 }, (_, i) => ({ v: i * 5, pos: at(i, outer, 12), small: false }));
  const r = unit === 'hour' ? (value >= 12 ? inner : outer) : outer;
  const knob = unit === 'hour' ? at(value % 12, r, 12) : at(value, outer, 60);
  const deg = unit === 'hour' ? (value % 12) * 30 : value * 6;

  return (
    <View
      style={[st.dial, { width: size, height: size, borderRadius: size / 2 }]}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={pick}
      onResponderMove={pick}
      onResponderRelease={onRelease}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={unit === 'hour' ? tr('Soat') : tr('Daqiqa')}
      accessibilityValue={{ text: pad(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const n = unit === 'hour' ? 24 : 60;
        onChange((value + (e.nativeEvent.actionName === 'increment' ? 1 : n - 1)) % n);
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {/* Mil: markazdan tanlangan raqamgacha */}
        <View style={[st.hand, { left: size / 2 - 1, top: size / 2 - r, height: r * 2, transform: [{ rotate: `${deg}deg` }] }]}>
          <View style={{ flex: 1, backgroundColor: colors.primary }} />
          <View style={{ flex: 1 }} />
        </View>
        <View style={[st.center, { left: size / 2 - 4, top: size / 2 - 4 }]} />
        <View style={[st.knob, knob]} />
        {labels.map((l) => {
          const on = l.v === value;
          return (
            <View key={l.v} style={[st.label, l.pos]}>
              <Text style={[st.labelText, l.small && st.labelSmall, on && st.labelOn]}>{unit === 'minute' ? pad(l.v) : l.v}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Raqam bilan yozish: Soat va Daqiqa maydonlari */
function TypeInput({ h, m, onChange }: { h: number | null; m: number | null; onChange: (h: number, m: number) => void }) {
  const [hs, setHs] = useState(h === null ? '' : pad(h));
  const [ms, setMs] = useState(m === null ? '' : pad(m));
  const minuteRef = useRef<TextInputInstance>(null);
  const push = (a: string, b: string) => {
    const hh = Number(a || '0');
    const mm = Number(b || '0');
    if (hh <= 23 && mm <= 59) onChange(hh, mm);
  };
  const bad = (s: string, max: number) => s !== '' && Number(s) > max;
  return (
    <View style={st.typeRow}>
      <View>
        <TextInput
          value={hs}
          onChangeText={(t) => {
            const v = t.replace(/\D/g, '').slice(0, 2);
            setHs(v);
            push(v, ms);
            if (v.length === 2) minuteRef.current?.focus();
          }}
          keyboardType="number-pad"
          maxLength={2}
          autoFocus
          selectTextOnFocus
          placeholder="00"
          accessibilityLabel={tr('Soat')}
          style={[st.typeBox, bad(hs, 23) && st.typeBad, noOutline]}
        />
        <Text style={st.typeLabel}>{tr('Soat')}</Text>
      </View>
      <Text style={st.colon}>:</Text>
      <View>
        <TextInput
          ref={minuteRef}
          value={ms}
          onChangeText={(t) => {
            const v = t.replace(/\D/g, '').slice(0, 2);
            setMs(v);
            push(hs, v);
          }}
          keyboardType="number-pad"
          maxLength={2}
          selectTextOnFocus
          placeholder="00"
          accessibilityLabel={tr('Daqiqa')}
          style={[st.typeBox, bad(ms, 59) && st.typeBad, noOutline]}
        />
        <Text style={st.typeLabel}>{tr('Daqiqa')}</Text>
      </View>
    </View>
  );
}

/** Sana tanlash: faqat ruxsat etilgan kunlar (safar kunlari) faol */
function DateGrid({
  value,
  dates,
  onPick,
  onCancel,
}: {
  value: string;
  dates: string[];
  onPick: (d: string) => void;
  onCancel: () => void;
}) {
  useI18n();
  const [sel, setSel] = useState(value);
  const [month, setMonth] = useState(() => {
    const d = parseDate(value) ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const allowed = new Set(dates);
  const y = month.getFullYear();
  const mo = month.getMonth();
  const offset = (new Date(y, mo, 1).getDay() + 6) % 7;
  const count = new Date(y, mo + 1, 0).getDate();
  const cells: (string | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= count; d++) cells.push(toISO(new Date(y, mo, d)));
  while (cells.length % 7) cells.push(null);
  const first = dates[0] ?? value;
  const last = dates[dates.length - 1] ?? value;
  const canPrev = toISO(month) > first.slice(0, 8) + '01';
  const canNext = toISO(new Date(y, mo + 1, 1)) <= last;

  return (
    <View style={st.card}>
      <Text style={st.calHint}>{tr('Sanani tanlang')}</Text>
      <Text style={st.calBig}>{formatDate(sel, true)}</Text>
      <View style={st.calHead}>
        <Text style={st.calMonth}>
          {tr(MONTHS[mo])} {y}
        </Text>
        <View style={{ flexDirection: 'row', gap: 18 }}>
          <Pressable onPress={() => canPrev && setMonth(new Date(y, mo - 1, 1))} style={{ opacity: canPrev ? 1 : 0.25 }} hitSlop={8}>
            <Icon name="chevron-left" size={22} />
          </Pressable>
          <Pressable onPress={() => canNext && setMonth(new Date(y, mo + 1, 1))} style={{ opacity: canNext ? 1 : 0.25 }} hitSlop={8}>
            <Icon name="chevron-right" size={22} />
          </Pressable>
        </View>
      </View>
      <View style={st.grid}>
        {WEEK.map((w) => (
          <Text key={w} style={st.week}>
            {tr(w)}
          </Text>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={st.cell} />;
          const ok = allowed.has(d);
          const on = d === sel;
          return (
            <Pressable
              key={d}
              disabled={!ok}
              onPress={() => setSel(d)}
              style={st.cell}
              accessibilityRole="button"
              accessibilityState={{ disabled: !ok, selected: on }}
            >
              <View style={[st.cellIn, on && st.cellOn]}>
                <Text style={[st.cellText, !ok && { color: '#C4C4D4' }, on && { color: '#fff' }]}>{Number(d.slice(8))}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View style={st.actions}>
        <View style={st.buttons}>
          <Pressable onPress={onCancel} hitSlop={8}>
            <Text style={st.action}>{tr('Bekor qilish')}</Text>
          </Pressable>
          <Pressable onPress={() => onPick(sel)} hitSlop={8} style={st.okBtn} accessibilityRole="button">
            <Text style={st.okText}>OK</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** Formadagi vaqt maydoni: bosilsa TimePicker ochiladi */
export function TimeField({
  label,
  value,
  onPress,
  icon = 'clock',
  error,
}: {
  label: string;
  value: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Icon>['name'];
  error?: string;
}) {
  useI18n();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={st.fieldLabel} numberOfLines={1}>
        {label}
      </Text>
      <Pressable
        onPress={onPress}
        style={[st.field, !!error && { borderColor: colors.danger }]}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Icon name={icon} size={18} color={value ? colors.primary : colors.muted} />
        <Text style={[st.fieldText, !value && { color: '#A0AEB5' }]}>{value || tr('Tanlang')}</Text>
      </Pressable>
      {error ? <Text style={st.fieldError}>{error}</Text> : null}
    </View>
  );
}

const st = StyleSheet.create({
  kbd: { width: 26, height: 18, borderRadius: 4, borderWidth: 1.8, borderColor: colors.text, justifyContent: 'center', gap: 2 },
  kbdRow: { flexDirection: 'row', justifyContent: 'center', gap: 1.5 },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,20,50,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 380, backgroundColor: colors.card, borderRadius: 28, padding: 20 },
  title: { textAlign: 'center', fontSize: 16, fontWeight: '700', color: colors.muted },
  modeBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 8 },
  modeText: { fontSize: 18, fontWeight: '700', color: colors.text },
  menu: {
    position: 'absolute',
    top: 36,
    minWidth: 220,
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingHorizontal: 16, paddingVertical: 12 },
  menuText: { fontSize: 16, fontWeight: '600', color: colors.text },
  menuValue: { fontSize: 16, color: colors.muted, fontVariant: ['tabular-nums'] },
  digits: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 14, marginBottom: 18 },
  digit: { width: 104, height: 80, borderRadius: 14, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  digitOn: { backgroundColor: colors.primaryLight },
  digitText: { fontSize: 52, fontWeight: '500', color: colors.text, fontVariant: ['tabular-nums'] },
  digitTextOn: { color: colors.primary },
  colon: { fontSize: 48, fontWeight: '500', color: colors.text, marginHorizontal: 10, marginBottom: 6 },
  dial: { alignSelf: 'center', backgroundColor: colors.bg },
  hand: { position: 'absolute', width: 2 },
  center: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
  knob: { position: 'absolute', width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary },
  label: { position: 'absolute', width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  labelText: { fontSize: 16, color: colors.text, fontWeight: '500' },
  labelSmall: { fontSize: 14, color: colors.muted },
  labelOn: { color: '#fff', fontWeight: '800' },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  dateText: { fontSize: 17, fontWeight: '600', color: colors.text },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  // Tor ekranda yoki yirik shriftda sig'masa — OK keyingi qatorga o'tadi, chetga chiqib ketmaydi
  buttons: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    columnGap: 18,
    rowGap: 10,
  },
  action: { fontSize: 16, fontWeight: '700', color: colors.primary },
  okBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 9,
    minWidth: 64,
    alignItems: 'center',
  },
  okText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  typeRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', marginTop: 14 },
  typeBox: {
    width: 104,
    height: 80,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.card,
    textAlign: 'center',
    fontSize: 48,
    color: colors.text,
    fontVariant: ['tabular-nums'],
  },
  typeBad: { borderColor: colors.danger },
  typeLabel: { fontSize: 13, color: colors.muted, marginTop: 6 },
  calHint: { fontSize: 14, fontWeight: '700', color: colors.muted },
  calBig: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: 8, marginBottom: 14 },
  calHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  calMonth: { fontSize: 16, fontWeight: '700', color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  week: { width: `${100 / 7}%`, textAlign: 'center', fontSize: 13, color: colors.muted, paddingVertical: 8 },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  cellIn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  cellOn: { backgroundColor: colors.primary },
  cellText: { fontSize: 16, color: colors.text, fontWeight: '600' },
  fieldLabel: { fontSize: 13, color: colors.muted, marginBottom: 6, fontWeight: '600' },
  field: {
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
  fieldText: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  fieldError: { color: colors.danger, fontSize: 12, marginTop: 4 },
});

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Place } from '../destinations/types';
import { PLACE_IMAGES } from '../destinations/placeImages';
import { PLACE_PHOTOS } from '../destinations/placePhotos';
import { usePrice } from '../currency';
import { kindStyle } from '../kinds';
import { colors, shadow } from '../theme';
import FadeInPhoto from './FadeInPhoto';
import { Icon } from './ui';
import { tr, useI18n } from '../i18n';
import { areaName, placeDesc, placeName, placeTip } from '../i18n/data';

type Props = {
  place: Place;
  /** Rejadagi vaqt — rasm ustida ko'rsatiladi */
  time?: string;
  /** Sarlavha (berilmasa — joy nomi) */
  title?: string;
  /** Belgilash katakchasi: undefined — yo'q, true/false — tanlangan/tanlanmagan */
  selected?: boolean;
  /** Bajarilgan (rejadagi joy) */
  done?: boolean;
  /** Rasm ostidagi qo'shimcha yozuv (masalan, "Ulgurmagan edingiz") */
  badge?: string;
  /** Foydalanuvchi izohi (maslahat o'rniga) */
  note?: string;
  onPress?: () => void;
  /** Katakcha bosilganda (berilmasa — onPress) */
  onCheck?: () => void;
  /** Vaqt belgisi bosilsa (vaqtni tez o'zgartirish) */
  onTime?: () => void;
  /** O'ng yuqori burchakdagi qo'shimcha tugma (masalan, o'chirish) */
  onRemove?: () => void;
};

const duration = (h: number) => (h >= 1 ? tr('{h} soat', { h }) : tr('{min} daq', { min: Math.round(h * 60) }));

/**
 * Joy kartochkasi: tepada rasm (yuklanguncha och fon, keyin silliq paydo bo'ladi),
 * nomi, hudud, vaqt va narx, joy haqida izoh. "Batafsil" — maslahat va rasm muallifi.
 */
export default function PlaceCard({ place, time, title, selected, done, badge, note, onPress, onCheck, onTime, onRemove }: Props) {
  useI18n();
  const formatUsd = usePrice();
  const [open, setOpen] = useState(false);
  // Rasm ochilmasa (internet yo'q) — bo'sh kulrang quti o'rniga ixcham kartochka
  const [broken, setBroken] = useState(false);
  const k = kindStyle(place);
  const photo = broken ? undefined : PLACE_PHOTOS[place.id];
  const dim = selected === false;
  const desc = placeDesc(place);
  const tip = note ?? placeTip(place);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [st.card, selected && st.cardOn, pressed && onPress && { opacity: 0.92 }]}
      accessibilityRole={selected !== undefined ? 'checkbox' : undefined}
      accessibilityState={selected !== undefined ? { checked: selected } : undefined}
    >
      <View style={photo ? st.photo : st.plainTop}>
        {photo ? (
          // Ilova ichidagi rasm (internetsiz ham), bo'lmasa — Wikimedia'dan
          <FadeInPhoto
            source={PLACE_IMAGES[place.id] ?? { uri: photo.url }}
            photoKey={photo.url}
            tone="light"
            onFail={() => setBroken(true)}
          />
        ) : null}
        {dim && photo && <View style={[StyleSheet.absoluteFill, st.dim]} />}
        <View style={photo ? st.topRow : st.topRowPlain}>
          <View style={st.chips}>
            {time ? (
              <Pressable
                onPress={onTime}
                disabled={!onTime}
                hitSlop={8}
                style={st.timeChip}
                accessibilityRole={onTime ? 'button' : undefined}
                accessibilityLabel={onTime ? tr("Vaqtni o'zgartirish: {time}", { time }) : undefined}
              >
                <Icon name="clock" size={12} color={colors.primaryDark} />
                <Text style={st.timeText}>{time}</Text>
              </Pressable>
            ) : null}
            <View style={[st.kindChip, { backgroundColor: k.bg }]}>
              <Icon name={k.icon} size={12} color={k.color} />
              <Text style={[st.kindText, { color: k.color }]}>{k.label}</Text>
            </View>
          </View>
          {selected !== undefined || done !== undefined ? (
            <Pressable
              onPress={onCheck ?? onPress}
              hitSlop={10}
              style={[st.check, (selected || done) && st.checkOn]}
              accessibilityRole={done !== undefined ? 'checkbox' : undefined}
              accessibilityState={done !== undefined ? { checked: done } : undefined}
              accessibilityLabel={done !== undefined ? tr('Bajarildi') : undefined}
            >
              {(selected || done) && <Icon name="check" size={15} color="#fff" />}
            </Pressable>
          ) : null}
          {onRemove ? (
            <Pressable onPress={onRemove} hitSlop={10} style={st.remove} accessibilityLabel={tr("O'chirish")}>
              <Icon name="x" size={16} color={colors.text} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={st.body}>
        <Text style={[st.name, (dim || done) && { color: colors.muted }, done && st.doneText]}>{title ?? placeName(place)}</Text>
        <Text style={st.meta} numberOfLines={1}>
          {badge ? <Text style={{ color: colors.accent, fontWeight: '700' }}>{badge} · </Text> : null}
          {place.area !== '*' ? `${areaName(place.area)} · ` : ''}
          {duration(place.hours)} · {formatUsd(place.cost)}
        </Text>
        {desc ? (
          <Text style={st.desc} numberOfLines={open ? undefined : 3}>
            {desc}
          </Text>
        ) : null}
        {open && tip ? (
          <View style={st.tip}>
            <Icon name="info" size={14} color={colors.primary} />
            <Text style={st.tipText}>{tip}</Text>
          </View>
        ) : null}
        {open && photo ? (
          <Text style={st.credit} numberOfLines={2}>
            {tr('Rasm: {author} · {license}', { author: photo.author || 'Wikimedia Commons', license: photo.license })}
          </Text>
        ) : null}
        <Pressable onPress={() => setOpen((o) => !o)} hitSlop={8} style={st.more}>
          <Text style={st.moreText}>{open ? tr('Yopish') : tr('Batafsil va maslahat')}</Text>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={15} color={colors.primary} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadow,
  },
  cardOn: { borderColor: colors.primary },
  photo: { height: 140, backgroundColor: '#E2E2F0', overflow: 'hidden' },
  plainTop: { paddingHorizontal: 12, paddingTop: 12 },
  center: { alignItems: 'center', justifyContent: 'center' },
  dim: { backgroundColor: 'rgba(255,255,255,0.45)' },
  topRow: { position: 'absolute', top: 10, left: 10, right: 10, flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  topRowPlain: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  chips: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  timeText: { color: colors.primaryDark, fontWeight: '800', fontSize: 13 },
  kindChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  kindText: { fontSize: 12, fontWeight: '700' },
  check: {
    width: 28,
    height: 28,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(20,20,50,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  remove: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 14, paddingTop: 12 },
  name: { fontSize: 17, fontWeight: '800', color: colors.text },
  doneText: { textDecorationLine: 'line-through' },
  meta: { fontSize: 13, color: colors.muted, marginTop: 3 },
  desc: { fontSize: 14, color: colors.text, lineHeight: 20, marginTop: 8 },
  tip: { flexDirection: 'row', gap: 7, backgroundColor: colors.primaryLight, borderRadius: 12, padding: 10, marginTop: 10 },
  tipText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 19 },
  credit: { fontSize: 11, color: colors.muted, marginTop: 8 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10, alignSelf: 'flex-start' },
  moreText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
});

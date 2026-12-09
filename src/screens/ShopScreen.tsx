import React, { useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { useScrollTop } from '../hooks/useScrollTop';
import { Trip } from '../types';
import { colors, shadow } from '../theme';
import { formatRange, todayISO, toISO } from '../utils';
import { Icon, IconName, Sheet } from '../components/ui';
import CityImage from '../components/CityImage';
import { CITIES } from '../destinations/data';
import { matchCity } from '../planner';
import { usePrice } from '../currency';
import { kindStyle, KindStyle } from '../kinds';
import { DEPARTURES, departureName, flightLinks, hotelLinks, LinkItem, trainLinks, TripQuery } from '../links';
import { tr, useI18n } from '../i18n';
import { areaName, cityName, placeName } from '../i18n/data';

type Props = {
  trips: Trip[];
  departure: string;
  onDeparture: (code: string) => void;
};

type Target = { key: string; label: string; query: TripQuery; trip?: Trip };

/** Bron va chiptalar: Zento sotmaydi — eng yaxshi saytlarga yo'naltiradi */
export default function ShopScreen({ trips, departure, onDeparture }: Props) {
  // Sahifaga qaytilganda — boshidan
  const top = useRef<ScrollViewInstance>(null);
  useScrollTop(top);
  useI18n();
  const formatUsd = usePrice();
  const targets: Target[] = useMemo(() => {
    const today = todayISO();
    const own = trips
      .filter((t) => t.endDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .map((t) => ({
        key: t.id,
        label: t.destination.split(',')[0],
        trip: t,
        query: { destination: t.destination, city: matchCity(t.destination), checkin: t.startDate, checkout: t.endDate },
      }));
    if (own.length) return own;
    // Sayohat bo'lmasa — mashhur shaharlar, 2 haftadan keyin 4 kecha
    const d = new Date();
    const inD = toISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 14));
    const outD = toISO(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 18));
    return CITIES.map((c) => ({ key: c.id, label: cityName(c), query: { destination: c.name, city: c, checkin: inD, checkout: outD } }));
  }, [trips]);

  const [key, setKey] = useState<string | null>(null);
  const [depOpen, setDepOpen] = useState(false);
  const target = targets.find((t) => t.key === key) ?? targets[0];
  const q = target.query;
  const tickets = (q.city?.places ?? []).filter((p) => p.ticket);
  const planned = new Set(target.trip?.activities.map((a) => a.placeId).filter(Boolean));

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={top} contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
        <Text style={st.title}>{tr('Xaridlar')}</Text>
        <Text style={st.sub}>{tr("Zento sotmaydi — sizni ishonchli saytlarga shahar va sanalar to'ldirilgan holda yo'naltiramiz.")}</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips} style={st.chipsWrap}>
          {targets.map((t) => {
            const active = t.key === target.key;
            return (
              <Pressable key={t.key} onPress={() => setKey(t.key)} style={[st.chip, active && st.chipActive]}>
                <Text style={[st.chipText, active && { color: '#fff' }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <CityImage destination={q.destination} cityId={q.city?.id} style={st.hero} shade>
          <View />
          <View>
            <Text style={st.heroTitle}>{q.city ? `${q.city.flag} ${cityName(q.city)}` : q.destination}</Text>
            <Text style={st.heroSub}>
              {formatRange(q.checkin, q.checkout)}
              {target.trip ? '' : ` · ${tr('namuna sanalar')}`}
            </Text>
          </View>
        </CityImage>

        <Section icon="home" title={tr('Mehmonxonalar')} />
        {hotelLinks(q).map((l) => (
          <LinkRow key={l.id} item={l} />
        ))}

        <Section icon="send" title={tr('Aviachiptalar')} />
        <Pressable onPress={() => setDepOpen(true)} style={({ pressed }) => [st.dep, pressed && { opacity: 0.8 }]}>
          <Icon name="map-pin" size={18} color={colors.primary} />
          <Text style={st.depText}>
            {tr('Qayerdan:')} <Text style={{ fontWeight: '800' }}>{departureName(departure)}</Text> ({departure})
          </Text>
          <Icon name="chevron-down" size={18} color={colors.muted} />
        </Pressable>
        {[...trainLinks(q), ...flightLinks(q, departure)].map((l) => (
          <LinkRow key={l.id} item={l} />
        ))}

        {tickets.length > 0 && (
          <>
            <Section icon="tag" title={tr('Oldindan chipta oling')} />
            <Text style={st.hint}>{tr('Bu joylarga navbat uzun yoki chiptalar tez tugaydi — rasmiy saytdan oldindan oling.')}</Text>
            {tickets.map((p) => (
              <LinkRow
                key={p.id}
                item={{
                  id: p.id,
                  title: placeName(p),
                  subtitle: `${areaName(p.area) || tr("Shahar bo'ylab")} · ${formatUsd(p.cost)}${planned.has(p.id) ? ` · ${tr('rejangizda ✓')}` : ''}`,
                  url: p.ticket as string,
                  icon: 'tag',
                }}
                kind={kindStyle(p)}
              />
            ))}
          </>
        )}

        <Text style={st.foot}>
          {tr("Havolalar tashqi saytlarda ochiladi. Narx va mavjudlikni o'sha saytda tekshiring. Zento bronlar uchun javobgar emas.")}
        </Text>
      </ScrollView>

      <Sheet visible={depOpen} title={tr('Qayerdan uchasiz?')} onClose={() => setDepOpen(false)}>
        {DEPARTURES.map((d) => (
          <Pressable
            key={d.code}
            onPress={() => {
              onDeparture(d.code);
              setDepOpen(false);
            }}
            style={st.depRow}
          >
            <Text style={[st.depName, d.code === departure && { color: colors.primary, fontWeight: '800' }]}>{tr(d.name)}</Text>
            <Text style={st.depCode}>{d.code}</Text>
            {d.code === departure && <Icon name="check" size={18} color={colors.primary} />}
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}

function Section({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View style={st.section}>
      <View style={st.sectionIcon}>
        <Icon name={icon} size={16} color={colors.primary} />
      </View>
      <Text style={st.sectionTitle}>{title}</Text>
    </View>
  );
}

function LinkRow({ item, kind }: { item: LinkItem; kind?: KindStyle }) {
  return (
    <Pressable
      onPress={() => Linking.openURL(item.url)}
      accessibilityRole="link"
      style={({ pressed }) => [st.link, pressed && { opacity: 0.85 }]}
    >
      <View style={[st.linkIcon, kind && { backgroundColor: kind.bg }]}>
        <Icon name={kind ? kind.icon : item.icon} size={20} color={kind ? kind.color : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={st.linkTitle}>{item.title}</Text>
        <Text style={st.linkSub} numberOfLines={2}>
          {item.subtitle}
        </Text>
      </View>
      <Icon name="external-link" size={18} color={colors.muted} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: 4, lineHeight: 20 },
  chipsWrap: { marginHorizontal: -20, marginTop: 16, flexGrow: 0 },
  chips: { gap: 8, paddingHorizontal: 20 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  hero: { height: 150, borderRadius: 24, marginTop: 14, padding: 16, justifyContent: 'space-between' },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  heroSub: { color: '#E6E6FF', fontSize: 13, marginTop: 2 },
  section: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, marginBottom: 10 },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  hint: { fontSize: 13, color: colors.muted, marginBottom: 10, lineHeight: 18 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    ...shadow,
  },
  linkIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  linkSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  dep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primaryLight,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginBottom: 10,
  },
  depText: { flex: 1, fontSize: 14, color: colors.text },
  depRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  depName: { flex: 1, fontSize: 16, color: colors.text },
  depCode: { fontSize: 13, color: colors.muted, fontWeight: '700' },
  foot: { fontSize: 12, color: colors.muted, marginTop: 18, lineHeight: 17 },
});

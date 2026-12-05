import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Trip } from '../types';
import { colors, noOutline, shadow } from '../theme';
import { Icon, IconName, Sheet } from '../components/ui';
import { aiLeft, aiLimit, Settings, TIERS } from '../settings';
import { DEPARTURES, departureName } from '../links';
import { CURRENCIES, currencyInfo } from '../currency';
import { PHOTO_CREDITS } from '../destinations/photos';
import { PLACE_PHOTOS } from '../destinations/placePhotos';
import { CITIES } from '../destinations/data';
import { confirm } from '../confirm';
import { LANGS, tr, useI18n } from '../i18n';
import { cityName, placeName } from '../i18n/data';

type Props = {
  trips: Trip[];
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onTariffs: () => void;
  onLogin: () => void;
  onSignOut: () => void;
};

export default function ProfileScreen({ trips, settings, onChange, onTariffs, onLogin, onSignOut }: Props) {
  const { lang } = useI18n();
  const [sheet, setSheet] = useState<null | 'departure' | 'currency' | 'language' | 'credits' | 'about'>(null);
  const [name, setName] = useState(settings.name);
  const tier = TIERS.find((t) => t.id === settings.tier) ?? TIERS[0];
  const left = aiLeft(settings);
  const cities = new Set(trips.map((t) => t.destination.split(',')[0].trim().toLowerCase())).size;

  return (
    <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Text style={st.title}>{tr('Profil')}</Text>

      <View style={st.card}>
        <View style={st.avatar}>
          <Text style={st.avatarText}>{(name.trim() || 'S')[0].toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.label}>{tr('Ismingiz')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => onChange({ name: name.trim() })}
            onSubmitEditing={() => onChange({ name: name.trim() })}
            placeholder={tr('Ismingizni yozing')}
            placeholderTextColor={colors.muted}
            style={[st.nameInput, noOutline]}
            maxLength={30}
          />
          <Text style={st.email} numberOfLines={1}>
            {settings.user ? settings.user.email : tr('Mehmon — hisobsiz')}
          </Text>
        </View>
      </View>

      <View style={st.stats}>
        <Stat value={trips.length} label={tr('sayohat')} />
        <Stat value={cities} label={tr('shahar')} />
        <Stat value={trips.reduce((s, t) => s + t.activities.filter((a) => a.done).length, 0)} label={tr("ko'rilgan joy")} />
      </View>

      <Pressable onPress={onTariffs} style={({ pressed }) => [st.tier, pressed && { opacity: 0.9 }]}>
        <View style={st.tierIcon}>
          <Icon name={tier.icon as IconName} size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.tierName}>{tr('Tarif: {name}', { name: tr(tier.name) })}</Text>
          <Text style={st.tierSub}>
            {left === null
              ? tr('Cheksiz AI savollar')
              : tr('Bugun {left}/{ailimit} ta AI savol qoldi', { left, ailimit: aiLimit(settings) ?? '' })}
          </Text>
        </View>
        <View style={st.upgrade}>
          <Text style={st.upgradeText}>{tr('Tariflar')}</Text>
        </View>
      </Pressable>

      <Text style={st.section}>{tr('Sozlamalar')}</Text>
      <View style={st.group}>
        <Row
          icon="send"
          title={tr('Uchish shahri')}
          value={`${departureName(settings.departure)} (${settings.departure})`}
          onPress={() => setSheet('departure')}
        />
        <Row
          icon="dollar-sign"
          title={tr('Valyuta')}
          value={tr(currencyInfo(settings.currency).label)}
          onPress={() => setSheet('currency')}
        />
        <Row icon="globe" title={tr('Til')} value={LANGS.find((l) => l.code === lang)?.name ?? ''} onPress={() => setSheet('language')} />
        {settings.user ? (
          <Row
            icon="log-out"
            title={tr('Hisobdan chiqish')}
            danger
            last
            onPress={() =>
              confirm(
                tr('Hisobdan chiqish'),
                tr("Sayohatlaringiz shu telefonda saqlanib qoladi. Qayta kirish uchun email va parol kerak bo'ladi."),
                onSignOut,
                tr('Chiqish'),
              )
            }
          />
        ) : (
          <Row icon="log-in" title={tr("Kirish yoki ro'yxatdan o'tish")} last onPress={onLogin} />
        )}
      </View>

      <Text style={st.section}>{tr('Ilova')}</Text>
      <View style={st.group}>
        <Row icon="image" title={tr('Rasm mualliflari')} onPress={() => setSheet('credits')} />
        <Row icon="info" title={tr('Zento haqida')} onPress={() => setSheet('about')} last />
      </View>

      <Sheet visible={sheet === 'departure'} title={tr('Qayerdan uchasiz?')} onClose={() => setSheet(null)}>
        {DEPARTURES.map((d) => (
          <Pressable
            key={d.code}
            onPress={() => {
              onChange({ departure: d.code });
              setSheet(null);
            }}
            style={st.option}
          >
            <Text style={[st.optionText, d.code === settings.departure && { color: colors.primary, fontWeight: '800' }]}>{tr(d.name)}</Text>
            <Text style={st.optionCode}>{d.code}</Text>
            {d.code === settings.departure && <Icon name="check" size={18} color={colors.primary} />}
          </Pressable>
        ))}
      </Sheet>

      <Sheet visible={sheet === 'currency'} title={tr('Narxlar qaysi valyutada?')} onClose={() => setSheet(null)}>
        {CURRENCIES.map((c) => {
          const on = c.code === settings.currency;
          return (
            <Pressable
              key={c.code}
              onPress={() => {
                onChange({ currency: c.code });
                setSheet(null);
              }}
              style={st.option}
            >
              <Text style={[st.optionText, on && { color: colors.primary, fontWeight: '800' }]}>{tr(c.label)}</Text>
              <Text style={st.optionCode}>{c.code === 'USD' ? '' : `1$ ≈ ${c.perUsd.toLocaleString('ru-RU')}`}</Text>
              {on && <Icon name="check" size={18} color={colors.primary} />}
            </Pressable>
          );
        })}
        <Text style={[st.about, { marginTop: 12 }]}>
          {tr('Kurs taxminiy. Har bir sayohatning valyutasini sayohat oynasida alohida tanlash mumkin.')}
        </Text>
      </Sheet>

      <Sheet visible={sheet === 'language'} title={tr('Til')} onClose={() => setSheet(null)}>
        {LANGS.map((l) => {
          const on = l.code === lang;
          return (
            <Pressable
              key={l.code}
              onPress={() => {
                onChange({ lang: l.code });
                setSheet(null);
              }}
              style={st.option}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
            >
              <Text style={[st.optionText, on && { color: colors.primary, fontWeight: '800' }]}>{l.name}</Text>
              <Text style={st.optionCode}>{l.short}</Text>
              {on && <Icon name="check" size={18} color={colors.primary} />}
            </Pressable>
          );
        })}
      </Sheet>

      <Sheet visible={sheet === 'credits'} title={tr('Rasm mualliflari')} onClose={() => setSheet(null)}>
        <Text style={st.about}>{tr("Shahar rasmlari Wikimedia Commons'dan, mualliflarning ochiq litsenziyalari asosida.")}</Text>
        {PHOTO_CREDITS.map((c) => (
          <Pressable key={c.city} onPress={() => Linking.openURL(c.url)} style={st.credit}>
            <Text style={st.creditCity}>
              {(() => {
                const x = CITIES.find((y) => y.id === c.city);
                return x ? cityName(x) : c.city;
              })()}
            </Text>
            <Text style={st.creditMeta} numberOfLines={2}>
              {c.author} · {c.license}
            </Text>
          </Pressable>
        ))}
        <Text style={[st.about, { marginTop: 18 }]}>{tr("Joylar rasmlari ham Wikimedia Commons'dan:")}</Text>
        {CITIES.map((city) => {
          const list = city.places.filter((p) => PLACE_PHOTOS[p.id]);
          if (!list.length) return null;
          return (
            <View key={city.id}>
              <Text style={[st.creditCity, { marginTop: 10, marginBottom: 4 }]}>{cityName(city)}</Text>
              {list.map((p) => {
                const ph = PLACE_PHOTOS[p.id];
                return (
                  <Pressable key={p.id} onPress={() => Linking.openURL(ph.page)} style={st.creditSmall}>
                    <Text style={st.creditMeta} numberOfLines={2}>
                      <Text style={{ color: colors.text, fontWeight: '600' }}>{placeName(p)}</Text> — {ph.author || tr('Wikimedia Commons')}{' '}
                      · {ph.license}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </Sheet>

      <Sheet visible={sheet === 'about'} title={tr('Zento haqida')} onClose={() => setSheet(null)}>
        <Text style={st.about}>
          {tr(
            "Zento — sayohatni rejalashtirish ilovasi: {length} ta shahar uchun kunlik reja, byudjet, jomadon, bron havolalari va AI yordamchi. Zento hech narsa sotmaydi: mehmonxona va chiptalar uchun ishonchli saytlarga yo'naltiradi. Ma'lumotlaringiz telefoningizda saqlanadi. Sinov versiyasi · 2026",
            { length: CITIES.length },
          )}
        </Text>
      </Sheet>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={st.stat}>
      <Text style={st.statValue}>{value}</Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

function Row({
  icon,
  title,
  value,
  onPress,
  last,
  danger,
}: {
  icon: IconName;
  title: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [st.row, !last && st.rowBorder, pressed && { opacity: 0.7 }]}>
      <View style={[st.rowIcon, danger && { backgroundColor: '#FDECEC' }]}>
        <Icon name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <Text style={[st.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
      {value && <Text style={st.rowValue}>{value}</Text>}
      {onPress && <Icon name="chevron-right" size={18} color={colors.muted} />}
    </Pressable>
  );
}

const st = StyleSheet.create({
  creditSmall: { paddingVertical: 5 },
  scroll: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 24, padding: 16, ...shadow },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.primary },
  label: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  nameInput: { fontSize: 19, fontWeight: '800', color: colors.text, paddingVertical: 4 },
  email: { fontSize: 13, color: colors.muted },
  stats: { flexDirection: 'row', gap: 10, marginTop: 12 },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: 20, paddingVertical: 14, alignItems: 'center', ...shadow },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  tier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primaryLight,
    borderRadius: 22,
    padding: 14,
    marginTop: 12,
  },
  tierIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  tierName: { fontSize: 16, fontWeight: '800', color: colors.text },
  tierSub: { fontSize: 13, color: colors.muted, marginTop: 2 },
  upgrade: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  upgradeText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  section: { fontSize: 14, fontWeight: '800', color: colors.muted, marginTop: 24, marginBottom: 8, marginLeft: 4 },
  group: { backgroundColor: colors.card, borderRadius: 22, paddingHorizontal: 14, ...shadow },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  rowValue: { fontSize: 14, color: colors.muted },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: { flex: 1, fontSize: 16, color: colors.text },
  optionCode: { fontSize: 13, color: colors.muted, fontWeight: '700' },
  about: { fontSize: 15, color: colors.text, lineHeight: 22, marginBottom: 10 },
  credit: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  creditCity: { fontSize: 15, fontWeight: '700', color: colors.text },
  creditMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

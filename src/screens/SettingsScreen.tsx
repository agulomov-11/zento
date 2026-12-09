import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { colors, shadow } from '../theme';
import { Icon, IconButton, IconName, Sheet } from '../components/ui';
import { Settings } from '../settings';
import { remoteAccounts } from '../auth';
import { DEPARTURES, departureName } from '../links';
import { CURRENCIES, currencyInfo } from '../currency';
import { PHOTO_CREDITS } from '../destinations/photos';
import { PLACE_PHOTOS } from '../destinations/placePhotos';
import { CITIES } from '../destinations/data';
import { confirm } from '../confirm';
import { LANGS, tr, useI18n } from '../i18n';
import { cityName, placeName } from '../i18n/data';
import { useLive } from '../store/live';

type Props = {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onBack: () => void;
  onLogin: () => void;
  onSignOut: () => void | Promise<void>;
  /** Hisob va shu telefondagi sayohatlarni butunlay o'chirish (Google Play talabi) */
  onDeleteAccount: () => void;
};

/** Sozlamalar: uchish shahri, valyuta, til, hisob va ilova haqida ma'lumot (litsenziyalar) */
export default function SettingsScreen({ settings, onChange, onBack, onLogin, onSignOut, onDeleteAccount }: Props) {
  const { lang } = useI18n();
  useLive(); // kurs yangilansa — qayta chiziladi
  const [sheet, setSheet] = useState<null | 'departure' | 'currency' | 'language' | 'credits' | 'about'>(null);

  return (
    <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>
      <View style={st.header}>
        <IconButton name="arrow-left" onPress={onBack} label={tr('Orqaga')} />
        <Text style={st.title}>{tr('Sozlamalar')}</Text>
      </View>

      <Text style={st.section}>{tr('Umumiy')}</Text>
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
        <Row
          icon="moon"
          title={tr('Namoz vaqtlari')}
          hint={tr('Kun rejasi namozlar atrofida tuziladi, juma kuni — Juma. Umra safarida doim yoqiq.')}
          toggle={{ value: settings.prayers, onChange: (prayers) => onChange({ prayers }) }}
          last
        />
      </View>

      <Text style={st.section}>{tr('Hisob')}</Text>
      <View style={st.group}>
        {settings.user ? (
          <Row
            icon="log-out"
            title={tr('Hisobdan chiqish')}
            onPress={() =>
              confirm(
                tr('Hisobdan chiqish'),
                remoteAccounts()
                  ? tr('Sayohatlaringiz hisobingizda saqlanadi — qayta kirsangiz, ular qaytib keladi.')
                  : tr("Sayohatlaringiz shu telefonda saqlanib qoladi. Qayta kirish uchun email va parol kerak bo'ladi."),
                onSignOut,
                tr('Chiqish'),
              )
            }
          />
        ) : null}
        {settings.user ? (
          <Row
            icon="trash-2"
            title={tr("Hisobni o'chirish")}
            danger
            last
            onPress={() =>
              confirm(
                tr("Hisobni o'chirish"),
                tr("Hisobingiz va barcha sayohatlaringiz butunlay o'chiriladi. Buni qaytarib bo'lmaydi."),
                onDeleteAccount,
                tr("O'chirish"),
              )
            }
          />
        ) : (
          <Row icon="log-in" title={tr("Kirish yoki ro'yxatdan o'tish")} last onPress={onLogin} />
        )}
      </View>

      <Text style={st.section}>{tr('Ilova')}</Text>
      <View style={st.group}>
        <Row icon="info" title={tr('Zento haqida')} onPress={() => setSheet('about')} />
        <Row icon="image" title={tr('Rasm mualliflari')} onPress={() => setSheet('credits')} last />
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
                const x = CITIES.find((y) => y.id === c.city || y.name === c.city);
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

function Row({
  icon,
  title,
  value,
  onPress,
  last,
  danger,
  hint,
  toggle,
}: {
  icon: IconName;
  title: string;
  value?: string;
  onPress?: () => void;
  last?: boolean;
  danger?: boolean;
  /** Sarlavha ostidagi qisqa izoh */
  hint?: string;
  /** Yoqish/o'chirish tugmasi (qator bosilganda ham almashadi) */
  toggle?: { value: boolean; onChange: (v: boolean) => void };
}) {
  const press = toggle ? () => toggle.onChange(!toggle.value) : onPress;
  return (
    <Pressable onPress={press} disabled={!press} style={({ pressed }) => [st.row, !last && st.rowBorder, pressed && { opacity: 0.7 }]}>
      <View style={[st.rowIcon, danger && { backgroundColor: '#FDECEC' }]}>
        <Icon name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[st.rowTitle, danger && { color: colors.danger }]}>{title}</Text>
        {hint && <Text style={st.rowHint}>{hint}</Text>}
      </View>
      {value && <Text style={st.rowValue}>{value}</Text>}
      {toggle ? (
        <Switch
          value={toggle.value}
          onValueChange={toggle.onChange}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor="#fff"
          accessibilityLabel={title}
        />
      ) : (
        onPress && <Icon name="chevron-right" size={18} color={colors.muted} />
      )}
    </Pressable>
  );
}

const st = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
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
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowHint: { fontSize: 12, color: colors.muted, lineHeight: 17, marginTop: 2 },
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
  creditSmall: { paddingVertical: 5 },
  creditCity: { fontSize: 15, fontWeight: '700', color: colors.text },
  creditMeta: { fontSize: 12, color: colors.muted, marginTop: 2 },
});

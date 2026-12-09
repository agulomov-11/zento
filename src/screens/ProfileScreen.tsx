import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import { useScrollTop } from '../hooks/useScrollTop';
import { Trip } from '../types';
import { colors, noOutline, shadow } from '../theme';
import { Icon, IconButton, IconName } from '../components/ui';
import { aiLeft, aiLimit, Settings, TIERS } from '../settings';
import { tr, useI18n } from '../i18n';

type Props = {
  trips: Trip[];
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onTariffs: () => void;
  onSettings: () => void;
  onLogin: () => void;
};

/** Profil — faqat foydalanuvchining o'zi: ism, statistika, tarif. Qolgani — Sozlamalarda (tepadagi tishli g'ildirak). */
export default function ProfileScreen({ trips, settings, onChange, onTariffs, onSettings, onLogin }: Props) {
  // Sahifaga qaytilganda — boshidan
  const top = useRef<ScrollViewInstance>(null);
  useScrollTop(top);
  useI18n();
  const [name, setName] = useState(settings.name);
  const tier = TIERS.find((t) => t.id === settings.tier) ?? TIERS[0];
  const left = aiLeft(settings);
  const cities = new Set(trips.map((t) => t.destination.split(',')[0].trim().toLowerCase())).size;

  return (
    <ScrollView ref={top} contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={st.header}>
        <Text style={st.title}>{tr('Profil')}</Text>
        <IconButton name="settings" onPress={onSettings} label={tr('Sozlamalar')} />
      </View>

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
          {!settings.user && (
            <Pressable onPress={onLogin} hitSlop={8} style={st.login}>
              <Text style={st.loginText}>{tr("Kirish yoki ro'yxatdan o'tish")}</Text>
              <Icon name="chevron-right" size={15} color={colors.primary} />
            </Pressable>
          )}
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

const st = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 24, padding: 16, ...shadow },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.primary },
  label: { fontSize: 12, color: colors.muted, fontWeight: '600' },
  nameInput: { fontSize: 19, fontWeight: '800', color: colors.text, paddingVertical: 4 },
  email: { fontSize: 13, color: colors.muted },
  login: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 6 },
  loginText: { fontSize: 13, fontWeight: '800', color: colors.primary },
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
});

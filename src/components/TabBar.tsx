import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../theme';
import { IconName } from './ui';
import { tk, tr, useI18n } from '../i18n';

export type TabId = 'home' | 'trips' | 'ai' | 'shop' | 'profile';

const TABS: { id: TabId; icon: IconName; label: string }[] = [
  { id: 'home', icon: 'home', label: tk('Bosh sahifa') },
  { id: 'trips', icon: 'briefcase', label: tk('Sayohatlarim') },
  { id: 'ai', icon: 'message-circle', label: tk('Zento AI') },
  { id: 'shop', icon: 'shopping-bag', label: tk('Xaridlar') },
  { id: 'profile', icon: 'user', label: tk('Profil') },
];

/** Pastki menyu: faqat ikonkalar, o'rtada AI ajralib turadi */
export default function TabBar({ tab, onChange }: { tab: TabId; onChange: (t: TabId) => void }) {
  useI18n();
  const insets = useSafeAreaInsets();
  return (
    <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {TABS.map((t) => {
        const active = t.id === tab;
        if (t.id === 'ai') {
          return (
            <Pressable
              key={t.id}
              onPress={() => onChange(t.id)}
              accessibilityRole="tab"
              accessibilityLabel={tr(t.label)}
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [st.ai, active && st.aiActive, pressed && { opacity: 0.85 }]}
            >
              <Feather name={t.icon} size={24} color="#fff" />
            </Pressable>
          );
        }
        return (
          <Pressable
            key={t.id}
            onPress={() => onChange(t.id)}
            accessibilityRole="tab"
            accessibilityLabel={tr(t.label)}
            accessibilityState={{ selected: active }}
            style={st.item}
            hitSlop={8}
          >
            <Feather name={t.icon} size={23} color={active ? colors.primary : '#A3A3BC'} />
            <View style={[st.dot, active && { backgroundColor: colors.primary }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.card,
    paddingTop: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    shadowColor: '#2B2B6B',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  item: { alignItems: 'center', justifyContent: 'center', width: 56, height: 46 },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 5, backgroundColor: 'transparent' },
  ai: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginTop: -26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.bg,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  aiActive: { backgroundColor: colors.primaryDark },
});

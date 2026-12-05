import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

/** Asosiy ekranlar foni: tepada xavfsiz hudud, to'q rangli status bar */
export default function MainFrame({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={st.safe} edges={['top']}>
      <StatusBar style="dark" />
      {children}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
});

import React, { useEffect } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAnimValue } from '../hooks/useAnimValue';
import { tr, useI18n } from '../i18n';

/** Telefonning o'z splash ekrani bilan bir xil fon — o'tish sezilmaydi */
export const SPLASH_BG = '#0A1A2E';

const LOGO = require('../../assets/splash-icon.png');

/** Ochilish ekrani: logotip kattalashib chiqadi, keyin nom va shior */
export default function Splash({ onDone }: { onDone: () => void }) {
  useI18n();
  const logo = useAnimValue(0);
  const text = useAnimValue(0);
  const glow = useAnimValue(0);

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.parallel([
        Animated.spring(logo, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.timing(text, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.delay(650),
    ]);
    anim.start(({ finished }) => finished && onDone());
    return () => anim.stop();
  }, [logo, text, glow, onDone]);

  return (
    <View style={st.wrap}>
      <Animated.View style={[st.glow, { opacity: glow }]} pointerEvents="none">
        <LinearGradient
          colors={['rgba(31,179,142,0)', 'rgba(31,179,142,0.35)', 'rgba(91,91,214,0.35)', 'rgba(91,91,214,0)']}
          start={{ x: 0, y: 0.2 }}
          end={{ x: 1, y: 0.8 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View
        style={{
          opacity: logo.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
          transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) }],
        }}
      >
        <Image source={LOGO} style={st.logo} resizeMode="contain" />
      </Animated.View>
      <Animated.View
        style={{
          alignItems: 'center',
          opacity: text,
          transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        }}
      >
        <Text style={st.name}>
          Zento
          <Text style={{ color: '#F5A35C' }}>.</Text>
        </Text>
        <Text style={st.tag}>{tr('Sayohatingiz — bir ilovada')}</Text>
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: SPLASH_BG, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', top: '18%', left: '-20%', right: '-20%', height: 260, transform: [{ rotate: '-12deg' }] },
  logo: { width: 150, height: 150 },
  name: { color: '#fff', fontSize: 40, fontWeight: '800', letterSpacing: 0.5, marginTop: 4 },
  tag: { color: 'rgba(255,255,255,0.7)', fontSize: 15, marginTop: 6 },
});

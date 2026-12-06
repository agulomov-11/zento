import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, noOutline } from '../theme';
import { Icon, IconName } from '../components/ui';
import CityImage from '../components/CityImage';
import { POPULAR_CITIES } from '../destinations/data';
import {
  emailError,
  nameError,
  OAuthProvider,
  oauthProviders,
  passwordError,
  RESET_AVAILABLE,
  signIn,
  signInWithProvider,
  signUp,
  User,
} from '../auth';
import { useAnimValue } from '../hooks/useAnimValue';
import { Lang, tr, useI18n } from '../i18n';
import LangPills from '../components/LangPills';
import { cityName } from '../i18n/data';

type Mode = 'login' | 'register';

type Props = {
  onSignedIn: (user: User, remember: boolean) => void;
  onGuest: () => void;
  onLang: (l: Lang) => void;
};

const LOGO = require('../../assets/splash-icon.png');

export default function AuthScreen({ onSignedIn, onGuest, onLang }: Props) {
  const { lang } = useI18n();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const heroH = Math.round(Math.min(330, Math.max(250, height * 0.36)));

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState<{ field?: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  // Supabase'da yoqilgan tashqi kirish usullari (Google / Apple)
  const [providers, setProviders] = useState<Record<OAuthProvider, boolean>>({ google: false, apple: false });
  const [socialBusy, setSocialBusy] = useState<OAuthProvider | null>(null);
  useEffect(() => {
    let alive = true;
    oauthProviders().then((p) => alive && setProviders(p));
    return () => {
      alive = false;
    };
  }, []);

  // Rasm: mashhur shaharlar navbatma-navbat almashadi. Keyingi rasm ostki qatlamda oldindan yuklanadi;
  // joriy rasm ko'ringanidan 5 soniya o'tib, keyingisi to'liq yuklangan bo'lsagina ustidagi rasm silliq yo'qolib, uni ochadi.
  const [step, setStep] = useState(0);
  const [firstShown, setFirstShown] = useState(false);
  const [nextReady, setNextReady] = useState(-1);
  const [due, setDue] = useState(false);
  // Keyingi rasmlar faqat yuklangach joriyga aylanadi — demak ko'rinib turadi; birinchisini kutamiz
  const photoShown = step > 0 || firstShown;
  useEffect(() => {
    if (!photoShown) return;
    const t = setTimeout(() => setDue(true), 5000);
    return () => clearTimeout(t);
  }, [step, photoShown]);
  const advance = useCallback(() => {
    setDue(false);
    setStep((s) => s + 1);
  }, []);
  const leaving = due && nextReady === step + 1;
  const cityAt = (s: number) => POPULAR_CITIES[s % POPULAR_CITIES.length];
  const city = cityAt(step);

  // Ekran ochilganda forma pastdan chiqadi; rejim almashganda — silliq almashinadi
  const form = useAnimValue(0);
  useEffect(() => {
    Animated.timing(form, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [form]);
  const heroScale = useAnimValue(1);

  const switchMode = (m: Mode) => {
    Animated.timing(form, { toValue: 0.6, duration: 120, useNativeDriver: true }).start(() => {
      setMode(m);
      setDirty({});
      setServerError(null);
      setShow(false);
      Animated.timing(form, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
  };

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const say = (text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  };
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const errors = {
    name: mode === 'register' ? nameError(name) : null,
    email: emailError(email),
    password: passwordError(password),
  };
  const shown = (k: 'name' | 'email' | 'password') => (serverError?.field === k ? serverError.text : dirty[k] ? errors[k] : null);
  const status = (k: 'name' | 'email' | 'password'): 'error' | 'ok' | null => (shown(k) ? 'error' : dirty[k] && !errors[k] ? 'ok' : null);
  const touch = (k: string) => {
    setDirty((d) => (d[k] ? d : { ...d, [k]: true }));
    if (serverError) setServerError(null);
  };

  const submit = async () => {
    setDirty({ name: true, email: true, password: true });
    if (errors.name || errors.email || errors.password || busy) return;
    setBusy(true);
    const res = mode === 'login' ? await signIn(email, password) : await signUp(name, email, password);
    if (!res.ok) {
      setBusy(false);
      setServerError({ field: res.field, text: res.error });
      return;
    }
    finish(res.user, mode === 'register' ? true : remember);
  };

  // Muvaffaqiyat: forma yo'qoladi, rasm kattalashib ilovaga o'tiladi
  const finish = (user: User, keep: boolean) =>
    Animated.parallel([
      Animated.timing(form, { toValue: 0, duration: 260, useNativeDriver: true }),
      Animated.timing(heroScale, { toValue: 1.08, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start(() => onSignedIn(user, keep));

  const social = async (provider: OAuthProvider) => {
    if (!providers[provider]) {
      say(provider === 'google' ? tr("Google bilan kirish tez orada qo'shiladi") : tr("Apple bilan kirish tez orada qo'shiladi"));
      return;
    }
    if (socialBusy || busy) return;
    setServerError(null);
    setSocialBusy(provider);
    const res = await signInWithProvider(provider);
    setSocialBusy(null);
    if (!res) return; // oynani yopdi — hech narsa demaymiz
    if (!res.ok) {
      setServerError({ text: res.error });
      return;
    }
    finish(res.user, true);
  };

  const login = mode === 'login';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#fff' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Tepa: shahar rasmi */}
        <Animated.View style={[st.heroWrap, { height: heroH, transform: [{ scale: heroScale }] }]}>
          {POPULAR_CITIES.length > 1 && cityAt(step + 1) && (
            <HeroPhoto key={step + 1} cityId={cityAt(step + 1).id} onLoad={() => setNextReady(step + 1)} />
          )}
          {city && (
            <HeroPhoto
              key={step}
              cityId={city.id}
              leaving={leaving}
              onGone={advance}
              onLoad={step === 0 ? () => setFirstShown(true) : undefined}
            />
          )}
          <LinearGradient
            colors={['rgba(46,46,140,0.92)', 'rgba(67,67,176,0.55)', 'rgba(20,20,50,0.05)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0.6 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient colors={['rgba(0,0,0,0)', 'rgba(10,10,40,0.45)']} style={[StyleSheet.absoluteFill, { top: '55%' }]} />
          <View style={[st.heroContent, { paddingTop: insets.top + 18 }]}>
            <View style={st.brandRow}>
              <Image source={LOGO} style={st.logo} resizeMode="contain" />
              <Text style={st.brand}>
                Zento
                <Text style={{ color: '#F5A35C' }}>.</Text>
              </Text>
              <View style={{ flex: 1 }} />
              <LangPills value={lang} onChange={onLang} />
            </View>
            <Text style={st.tagline}>{tr('Sayohatingiz —\nbir ilovada.')}</Text>
            {city && (
              <View style={st.cityChip}>
                <Icon name="map-pin" size={13} color="#fff" />
                <Text style={st.cityChipText}>
                  {cityName(city)} {city.flag}
                </Text>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Forma */}
        <Animated.View
          style={[st.form, { opacity: form, transform: [{ translateY: form.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}
        >
          <Text style={st.title}>{login ? tr('Xush kelibsiz') : tr('Hisob yaratish')}</Text>
          <Text style={st.subtitle}>{login ? tr('Sayohatlaringizni davom ettirish uchun kiring') : tr('Bir daqiqada va bepul')}</Text>

          {!login && (
            <AuthField
              icon="user"
              placeholder={tr('Ismingiz')}
              value={name}
              onChangeText={(v) => {
                setName(v);
                touch('name');
              }}
              status={status('name')}
              error={shown('name')}
              autoCapitalize="words"
              textContentType="name"
              autoComplete="name"
            />
          )}
          <AuthField
            icon="mail"
            placeholder={tr('Email')}
            value={email}
            onChangeText={(v) => {
              setEmail(v.trim());
              touch('email');
            }}
            status={status('email')}
            error={shown('email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
          />
          <AuthField
            icon="lock"
            placeholder={tr('Parol')}
            value={password}
            onChangeText={(v) => {
              setPassword(v);
              touch('password');
            }}
            status={status('password')}
            error={shown('password')}
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType={login ? 'password' : 'newPassword'}
            autoComplete={login ? 'password' : 'new-password'}
            onSubmitEditing={submit}
            right={
              <Pressable
                onPress={() => setShow((v) => !v)}
                hitSlop={10}
                accessibilityLabel={show ? tr('Parolni yashirish') : tr("Parolni ko'rsatish")}
              >
                <Icon name={show ? 'eye' : 'eye-off'} size={19} color={colors.muted} />
              </Pressable>
            }
          />

          {login && (
            <View style={st.rowBetween}>
              <Pressable
                onPress={() => setRemember((v) => !v)}
                style={st.remember}
                hitSlop={6}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: remember }}
              >
                <View style={[st.box, remember && st.boxOn]}>{remember && <Icon name="check" size={13} color="#fff" />}</View>
                <Text style={st.rememberText}>{tr('Meni eslab qol')}</Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  say(
                    RESET_AVAILABLE
                      ? tr('Tiklash havolasi emailingizga yuborildi')
                      : tr("Parolni email orqali tiklash tez orada qo'shiladi"),
                  )
                }
                hitSlop={6}
              >
                <Text style={st.link}>{tr('Parolni unutdingizmi?')}</Text>
              </Pressable>
            </View>
          )}

          {serverError && !serverError.field && <Text style={st.formError}>{serverError.text}</Text>}

          <Pressable onPress={submit} disabled={busy} style={({ pressed }) => [{ marginTop: login ? 4 : 10 }, pressed && { opacity: 0.9 }]}>
            <LinearGradient colors={['#3A3AA8', '#5B5BD6', '#7A6FF0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={st.button}>
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={st.buttonText}>{login ? tr('Kirish') : tr("Ro'yxatdan o'tish")}</Text>
              )}
            </LinearGradient>
          </Pressable>

          <View style={st.divider}>
            <View style={st.line} />
            <Text style={st.dividerText}>{tr('yoki')}</Text>
            <View style={st.line} />
          </View>

          <View style={st.socialRow}>
            <SocialButton
              icon="google"
              color="#4285F4"
              label="Google"
              soon={!providers.google}
              busy={socialBusy === 'google'}
              onPress={() => social('google')}
            />
            <SocialButton
              icon="apple"
              color="#111"
              label="Apple"
              soon={!providers.apple}
              busy={socialBusy === 'apple'}
              onPress={() => social('apple')}
            />
          </View>

          <View style={st.footer}>
            <Text style={st.footerText}>{login ? tr("Hisobingiz yo'qmi? ") : tr('Hisobingiz bormi? ')}</Text>
            <Pressable onPress={() => switchMode(login ? 'register' : 'login')} hitSlop={8}>
              <Text style={st.footerLink}>{login ? tr("Ro'yxatdan o'ting") : tr('Kirish')}</Text>
            </Pressable>
          </View>
          <Pressable onPress={onGuest} hitSlop={8} style={{ alignSelf: 'center', marginTop: 14 }}>
            <Text style={st.guest}>{tr('Mehmon sifatida davom etish')}</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>

      {toast && (
        <View style={[st.toast, { bottom: insets.bottom + 20 }]} pointerEvents="none">
          <Icon name="clock" size={16} color="#fff" />
          <Text style={st.toastText}>{toast}</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

/** Kirish sahifasi tepasidagi bitta shahar rasmi; `leaving` bo'lsa silliq yo'qoladi va `onGone` chaqiriladi */
function HeroPhoto({ cityId, leaving, onLoad, onGone }: { cityId: string; leaving?: boolean; onLoad?: () => void; onGone?: () => void }) {
  const opacity = useAnimValue(1);
  useEffect(() => {
    if (!leaving) return;
    const anim = Animated.timing(opacity, { toValue: 0, duration: 600, useNativeDriver: true });
    anim.start(({ finished }) => finished && onGone?.());
    return () => anim.stop();
  }, [leaving, opacity, onGone]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity }]}>
      <CityImage cityId={cityId} style={StyleSheet.absoluteFill} onLoad={onLoad} />
    </Animated.View>
  );
}

function AuthField({
  icon,
  status,
  error,
  right,
  ...input
}: TextInputProps & { icon: IconName; status: 'error' | 'ok' | null; error: string | null; right?: React.ReactNode }) {
  const [focus, setFocus] = useState(false);
  const border = status === 'error' ? colors.danger : status === 'ok' ? colors.aurora : focus ? colors.primary : 'transparent';
  const iconColor = status === 'error' ? colors.danger : focus || status === 'ok' ? colors.primary : colors.muted;
  return (
    <View style={{ marginBottom: error ? 6 : 14 }}>
      <View style={[st.field, { borderColor: border }, (focus || status) && { backgroundColor: '#fff' }]}>
        <Icon name={icon} size={18} color={iconColor} />
        <TextInput
          {...input}
          placeholderTextColor={colors.muted}
          style={[st.input, noOutline]}
          onFocus={(e) => {
            setFocus(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            input.onBlur?.(e);
          }}
        />
        {right}
      </View>
      {error ? <Text style={st.fieldError}>{error}</Text> : null}
    </View>
  );
}

function SocialButton({
  icon,
  color,
  label,
  soon,
  busy,
  onPress,
}: {
  icon: 'google' | 'apple';
  color: string;
  label: string;
  soon: boolean;
  busy: boolean;
  onPress: () => void;
}) {
  useI18n();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [st.social, pressed && { opacity: 0.8 }]}
      accessibilityRole="button"
      accessibilityLabel={tr('{label} bilan kirish', { label })}
    >
      {busy ? <ActivityIndicator color={color} /> : <FontAwesome name={icon} size={20} color={color} />}
      <Text style={st.socialText}>{label}</Text>
      {soon && (
        <View style={st.soon}>
          <Text style={st.soonText}>{tr('Tez orada')}</Text>
        </View>
      )}
    </Pressable>
  );
}

const st = StyleSheet.create({
  heroWrap: { borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', backgroundColor: colors.primaryDark },
  heroContent: { flex: 1, paddingHorizontal: 24, paddingBottom: 22 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 48, height: 48, marginLeft: -6 },
  brand: { color: '#fff', fontSize: 32, fontWeight: '800', letterSpacing: 0.3 },
  tagline: { color: 'rgba(255,255,255,0.88)', fontSize: 16, lineHeight: 23, marginTop: 10 },
  cityChip: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  cityChipText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  form: { paddingHorizontal: 24, paddingTop: 26 },
  title: { fontSize: 30, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 22 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F4F4FA',
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 18,
    height: 56,
  },
  input: { flex: 1, minWidth: 0, fontSize: 16, color: colors.text, height: '100%' },
  fieldError: { color: colors.danger, fontSize: 12.5, marginTop: 5, marginLeft: 18, marginBottom: 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, marginTop: 2 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  rememberText: { fontSize: 14, color: colors.text },
  link: { fontSize: 14, fontWeight: '700', color: colors.primary },
  formError: { color: colors.danger, fontSize: 13, textAlign: 'center', marginBottom: 10 },
  button: { height: 58, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontSize: 13, color: colors.muted },
  socialRow: { flexDirection: 'row', gap: 12 },
  social: {
    flex: 1,
    height: 56,
    borderRadius: 999,
    backgroundColor: '#F4F4FA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  socialText: { fontSize: 16, fontWeight: '700', color: colors.text },
  soon: {
    position: 'absolute',
    top: -8,
    right: 12,
    backgroundColor: colors.accentLight,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  soonText: { fontSize: 10, fontWeight: '800', color: colors.accent },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24 },
  footerText: { fontSize: 14, color: colors.muted },
  footerLink: { fontSize: 14, fontWeight: '800', color: colors.primary },
  guest: { fontSize: 13, color: colors.muted, textDecorationLine: 'underline' },
  toast: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.night,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  toastText: { color: '#fff', fontSize: 14, flex: 1 },
});

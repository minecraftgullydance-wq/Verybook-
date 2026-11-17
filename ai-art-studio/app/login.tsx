import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Field, H1, P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { fetchGoogleProfile, loginEmail, registerEmail } from '@/lib/auth';
import { C } from '@/lib/theme';

WebBrowser.maybeCompleteAuthSession();

type GoogleIds = { iosClientId?: string; androidClientId?: string; webClientId?: string };
const googleIds: GoogleIds = (Constants.expoConfig?.extra as any)?.googleAuth ?? {};
const googleConfigured = !!(Platform.OS === 'ios' ? googleIds.iosClientId : Platform.OS === 'android' ? googleIds.androidClientId : googleIds.webClientId);

export default function Login() {
  const { setUser, clearApiKey } = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setAppleAvailable).catch(() => {});
  }, []);

  async function submitEmail() {
    setLoading(true);
    setError('');
    try {
      const u = mode === 'login' ? await loginEmail(email, password) : await registerEmail(name, email, password);
      await setUser(u);
    } catch (e: any) {
      setError(e?.message ?? 'Errore di accesso.');
    } finally {
      setLoading(false);
    }
  }

  async function signInApple() {
    try {
      const cred = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      const fullName = cred.fullName ? AppleAuthentication.formatFullName(cred.fullName) : '';
      await setUser({ id: `apple:${cred.user}`, name: fullName || 'Utente Apple', email: cred.email ?? '', provider: 'apple' });
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') setError('Accesso con Apple non riuscito.');
    }
  }

  return (
    <LinearGradient colors={['#1B1030', C.bg, C.bg]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
            <Text style={st.ok}>✅ Chiave Gemini verificata</Text>
            <H1>Accedi all'Atelier</H1>
            <P>Passo 2 di 2 — scegli come entrare.</P>

            <View style={{ gap: 10 }}>
              {googleConfigured ? (
                <GoogleButton onUser={setUser} onError={setError} />
              ) : (
                <Button
                  variant="secondary"
                  icon="G"
                  title="Continua con Google"
                  onPress={() =>
                    Alert.alert(
                      'Google non ancora configurato',
                      'Per attivare il login Google inserisci i Client ID OAuth in app.json → expo.extra.googleAuth (vedi README). Nel frattempo puoi usare l\'email.',
                    )
                  }
                />
              )}
              {appleAvailable ? (
                <AppleAuthentication.AppleAuthenticationButton
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                  cornerRadius={16}
                  style={{ height: 50 }}
                  onPress={signInApple}
                />
              ) : Platform.OS !== 'ios' ? null : (
                <Button variant="secondary" icon="" title="Apple non disponibile su questo dispositivo" disabled />
              )}
            </View>

            <View style={st.divider}>
              <View style={st.line} />
              <Text style={{ color: C.muted }}>oppure con email</Text>
              <View style={st.line} />
            </View>

            <Card>
              {mode === 'register' && <Field label="Nome" value={name} onChangeText={setName} placeholder="Mario Rossi" />}
              <Field
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="tu@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
              <Field label="Password" value={password} onChangeText={setPassword} placeholder="Minimo 6 caratteri" secureTextEntry />
              {error ? <Text style={st.err}>{error}</Text> : null}
              <Button title={mode === 'login' ? 'Accedi' : 'Crea account'} onPress={submitEmail} loading={loading} />
              <Pressable onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
                <Text style={st.link}>{mode === 'login' ? 'Non hai un account? Registrati' : 'Hai già un account? Accedi'}</Text>
              </Pressable>
            </Card>

            <Button variant="ghost" title="← Cambia chiave API" onPress={clearApiKey} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function GoogleButton({ onUser, onError }: { onUser: (u: any) => Promise<void>; onError: (m: string) => void }) {
  const [request, response, promptAsync] = Google.useAuthRequest(googleIds);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (response?.type === 'success') {
      const token = response.authentication?.accessToken;
      if (!token) return onError('Google non ha restituito un token.');
      setBusy(true);
      fetchGoogleProfile(token)
        .then(onUser)
        .catch((e) => onError(e.message))
        .finally(() => setBusy(false));
    } else if (response?.type === 'error') onError('Accesso con Google non riuscito.');
  }, [response]);

  return <Button variant="secondary" icon="G" title="Continua con Google" disabled={!request} loading={busy} onPress={() => promptAsync()} />;
}

const st = StyleSheet.create({
  wrap: { padding: 22, gap: 18, paddingTop: 40 },
  ok: { color: C.success, fontWeight: '700' },
  err: { color: C.danger },
  link: { color: C.accent, textAlign: 'center', fontWeight: '600', paddingVertical: 6 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: 1, backgroundColor: C.border },
});

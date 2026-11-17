import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Field, H1, P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { imageModels, listModels, textModels } from '@/lib/gemini';
import { C } from '@/lib/theme';

export default function Welcome() {
  const { setApiKey, updateSettings, settings } = useApp();
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    const k = key.trim();
    if (!k) return setError('Incolla la tua chiave API Gemini.');
    setLoading(true);
    setError('');
    try {
      // Verifica reale della chiave: elenca i modelli disponibili per il tuo account.
      const models = await listModels(k);
      const img = imageModels(models).map((m) => m.name);
      const txt = textModels(models).map((m) => m.name);
      if (!img.length) throw new Error('La chiave è valida ma non ha accesso a nessun modello di immagini Gemini.');
      const pick = (list: string[], wanted: string, re: RegExp) => (list.includes(wanted) ? wanted : list.find((n) => re.test(n)) ?? list[0]);
      await updateSettings({
        fastImageModel: pick(img, settings.fastImageModel, /flash/i),
        proImageModel: pick(img, settings.proImageModel, /pro/i),
        textModel: txt.length ? pick(txt, settings.textModel, /flash/i) : settings.textModel,
      });
      await setApiKey(k);
    } catch (e: any) {
      setError(e?.message ?? 'Chiave non valida.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#1B1030', C.bg, C.bg]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
            <Text style={st.logo}>🎨</Text>
            <H1>Atelier AI</H1>
            <P>Il tuo studio d'arte con intelligenza artificiale: ritocco, restauro, upscaling per la stampa, quadri, poster e render fotorealistici. Senza crediti, senza limiti dell'app.</P>

            <Card>
              <Text style={st.step}>PASSO 1 DI 2</Text>
              <Text style={st.title}>La tua chiave API Gemini</Text>
              <P>
                L'app usa direttamente la tua chiave Google: nessun abbonamento, nessun credito interno. La chiave viene salvata
                cifrata solo su questo telefono e inviata esclusivamente ai server di Google.
              </P>
              <Field
                label="Chiave API"
                placeholder="AIza..."
                value={key}
                onChangeText={setKey}
                autoCapitalize="none"
                autoCorrect={false}
                secureTextEntry
                onSubmitEditing={save}
              />
              {error ? <Text style={st.err}>{error}</Text> : null}
              <Button title="Verifica e continua" onPress={save} loading={loading} />
              <Button
                variant="ghost"
                title="Non hai una chiave? Creala gratis su Google AI Studio"
                onPress={() => WebBrowser.openBrowserAsync('https://aistudio.google.com/app/apikey')}
              />
            </Card>

            <View style={st.note}>
              <P style={{ fontSize: 13 }}>
                ℹ️ L'app non ha crediti né limiti. Google però applica le sue quote all'account: il piano gratuito ha un limite
                giornaliero di richieste; con la fatturazione attiva su AI Studio puoi usarla senza interruzioni.
              </P>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 22, gap: 18, paddingTop: 40 },
  logo: { fontSize: 56 },
  step: { color: C.accent, fontWeight: '800', fontSize: 12, letterSpacing: 1.5 },
  title: { color: C.text, fontSize: 20, fontWeight: '700' },
  err: { color: C.danger, fontSize: 14 },
  note: { paddingHorizontal: 4 },
});

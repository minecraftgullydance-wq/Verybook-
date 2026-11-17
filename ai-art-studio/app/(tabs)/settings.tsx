import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Card, Chip, P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { imageModels, listModels, textModels, type ModelInfo } from '@/lib/gemini';
import { C } from '@/lib/theme';

export default function SettingsScreen() {
  const { user, apiKey, settings, updateSettings, clearApiKey, signOut } = useApp();
  const [models, setModels] = useState<ModelInfo[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadModels() {
    if (!apiKey) return;
    setLoading(true);
    try {
      setModels(await listModels(apiKey));
    } catch (e: any) {
      Alert.alert('Errore', e.message);
    } finally {
      setLoading(false);
    }
  }

  const masked = apiKey ? `${apiKey.slice(0, 6)}••••••${apiKey.slice(-4)}` : '—';

  return (
    <ScrollView contentContainerStyle={st.wrap}>
      <Card>
        <Text style={st.h}>👤 Account</Text>
        <P>
          {user?.name} · {user?.email || '—'} · accesso con {user?.provider === 'google' ? 'Google' : user?.provider === 'apple' ? 'Apple' : 'email'}
        </P>
        <Button variant="secondary" title="Esci" onPress={signOut} />
      </Card>

      <Card>
        <Text style={st.h}>🔑 Chiave API Gemini</Text>
        <P>{masked}</P>
        <P style={{ fontSize: 13 }}>Salvata cifrata solo su questo dispositivo. Nessun credito: paghi/consumi solo la quota del tuo account Google.</P>
        <Button
          variant="danger"
          title="Cambia chiave"
          onPress={() =>
            Alert.alert('Cambiare chiave?', 'Dovrai inserire una nuova chiave Gemini.', [
              { text: 'Annulla', style: 'cancel' },
              { text: 'Cambia', style: 'destructive', onPress: clearApiKey },
            ])
          }
        />
      </Card>

      <Card>
        <Text style={st.h}>🛡️ Qualità</Text>
        <Row
          title="Guardiano anatomico"
          desc="Dopo ogni immagine l'AI controlla mani (5 dita), volti, occhi e arti; se trova difetti li corregge in automatico. Più lento ma molto più affidabile."
          value={settings.anatomyGuard}
          onChange={(v) => updateSettings({ anatomyGuard: v })}
        />
        <Row
          title="Modello Pro per gli strumenti PRO"
          desc="Usa il modello di massima qualità per restauro, render, quadri e upscaling 4K."
          value={settings.preferPro}
          onChange={(v) => updateSettings({ preferPro: v })}
        />
      </Card>

      <Card>
        <Text style={st.h}>🧠 Modelli</Text>
        <P style={{ fontSize: 13 }}>
          Veloce: {settings.fastImageModel}
          {'\n'}Pro: {settings.proImageModel}
          {'\n'}Testo/visione: {settings.textModel}
        </P>
        {!models ? (
          <Button variant="secondary" title="Scegli tra i modelli disponibili" onPress={loadModels} loading={loading} />
        ) : (
          <>
            <ModelPicker title="Immagini — veloce" list={imageModels(models)} value={settings.fastImageModel} onPick={(m) => updateSettings({ fastImageModel: m })} />
            <ModelPicker title="Immagini — Pro" list={imageModels(models)} value={settings.proImageModel} onPick={(m) => updateSettings({ proImageModel: m })} />
            <ModelPicker title="Testo / visione" list={textModels(models)} value={settings.textModel} onPick={(m) => updateSettings({ textModel: m })} />
          </>
        )}
      </Card>

      <P style={{ fontSize: 12, textAlign: 'center' }}>Atelier AI · v1.0</P>
    </ScrollView>
  );
}

function Row({ title, desc, value, onChange }: { title: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={st.row}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ color: C.text, fontWeight: '700' }}>{title}</Text>
        <Text style={{ color: C.muted, fontSize: 13 }}>{desc}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: C.accent }} />
    </View>
  );
}

function ModelPicker({ title, list, value, onPick }: { title: string; list: ModelInfo[]; value: string; onPick: (m: string) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: C.muted, fontWeight: '700', fontSize: 13 }}>{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {list.length === 0 ? <P>Nessun modello disponibile</P> : list.map((m) => <Chip key={m.name} label={m.name} active={m.name === value} onPress={() => onPick(m.name)} />)}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, gap: 14, paddingBottom: 40 },
  h: { color: C.text, fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
});

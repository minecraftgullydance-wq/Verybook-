import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Chip, Field, P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { enhancePrompt } from '@/lib/gemini';
import { addCreation, setPendingImage, type WorkImage } from '@/lib/images';
import { runImage } from '@/lib/pipeline';
import { ASPECTS, CREATE_STYLES } from '@/lib/presets';
import { C, R } from '@/lib/theme';
import type { AspectRatio } from '@/lib/gemini';

export default function Create() {
  const { apiKey, settings } = useApp();
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(CREATE_STYLES[0]);
  const [aspect, setAspect] = useState<AspectRatio>('3:4');
  const [count, setCount] = useState(1);
  const [live, setLive] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [improving, setImproving] = useState(false);
  const [results, setResults] = useState<WorkImage[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const liveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liveSeq = useRef(0);

  const fullPrompt = (p: string) => `${p.trim()}\n\nStyle: ${style.suffix}`;

  async function generate(opts: { final?: boolean; livePreview?: boolean } = {}) {
    if (!apiKey || !prompt.trim()) return;
    const seq = ++liveSeq.current;
    setBusy(opts.livePreview ? 'Anteprima live…' : 'Creo la tua immagine…');
    try {
      const n = opts.livePreview ? 1 : count;
      const runs = Array.from({ length: n }, (_, i) =>
        runImage({
          apiKey,
          settings: opts.livePreview ? { ...settings, preferPro: false } : settings,
          prompt: n > 1 ? `${fullPrompt(prompt)}\nVariation ${i + 1}: explore a different composition.` : fullPrompt(prompt),
          aspectRatio: aspect,
          pro: !opts.livePreview,
          imageSize: opts.final ? '2K' : undefined,
          skipGuard: opts.livePreview,
          onStatus: n === 1 ? setBusy : undefined,
        }),
      );
      const out = await Promise.allSettled(runs);
      if (seq !== liveSeq.current) return; // superata da una richiesta più recente
      const ok = out.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
      if (!ok.length) {
        const err = out.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
        throw err?.reason ?? new Error('Nessuna immagine generata');
      }
      setResults(ok.map((r) => r.image));
      setNotes(ok[0].notes);
    } catch (e: any) {
      if (!opts.livePreview) Alert.alert('Ops', e?.message ?? 'Errore');
    } finally {
      if (seq === liveSeq.current) setBusy(null);
    }
  }

  // Generazione in tempo reale: rigenera un'anteprima veloce quando smetti di scrivere.
  useEffect(() => {
    if (!live || prompt.trim().length < 8) return;
    if (liveTimer.current) clearTimeout(liveTimer.current);
    liveTimer.current = setTimeout(() => generate({ livePreview: true }), 1800);
    return () => {
      if (liveTimer.current) clearTimeout(liveTimer.current);
    };
  }, [prompt, live, style, aspect]);

  async function improve() {
    if (!apiKey || !prompt.trim()) return;
    setImproving(true);
    try {
      setPrompt(await enhancePrompt(apiKey, settings.textModel, prompt, false));
    } catch (e: any) {
      Alert.alert('Ops', e.message);
    } finally {
      setImproving(false);
    }
  }

  function edit(img: WorkImage) {
    setPendingImage(img);
    router.push('/editor');
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={st.wrap} keyboardShouldPersistTaps="handled">
        <Field
          label="Descrivi l'immagine (anche in italiano)"
          value={prompt}
          onChangeText={setPrompt}
          placeholder="es. una donna anziana che legge in una biblioteca antica, luce dalla finestra"
          multiline
          style={{ minHeight: 100, textAlignVertical: 'top' }}
        />
        <View style={st.row}>
          <Button style={{ flex: 1 }} variant="secondary" icon="🪄" title="Migliora prompt" onPress={improve} loading={improving} />
          <View style={st.live}>
            <Text style={{ color: C.text, fontWeight: '600' }}>⚡ Live</Text>
            <Switch value={live} onValueChange={setLive} trackColor={{ true: C.accent }} />
          </View>
        </View>
        {live && <P style={{ fontSize: 12 }}>Modalità live: l'anteprima si aggiorna da sola mentre scrivi (modello veloce).</P>}

        <Text style={st.label}>Stile</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {CREATE_STYLES.map((s) => (
            <Chip key={s.id} label={s.label} active={style.id === s.id} onPress={() => setStyle(s)} />
          ))}
        </ScrollView>

        <Text style={st.label}>Formato</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {ASPECTS.map((a) => (
            <Chip key={a} label={a} active={aspect === a} onPress={() => setAspect(a)} />
          ))}
        </ScrollView>

        <Text style={st.label}>Varianti</Text>
        <View style={st.row}>
          {[1, 2, 4].map((n) => (
            <Chip key={n} label={`${n}`} active={count === n} onPress={() => setCount(n)} />
          ))}
        </View>

        <View style={st.row}>
          <Button style={{ flex: 1 }} icon="✨" title="Genera" onPress={() => generate()} disabled={!prompt.trim() || (!!busy && !live)} />
          <Button style={{ flex: 1 }} variant="secondary" icon="💎" title="Alta qualità 2K" onPress={() => generate({ final: true })} disabled={!prompt.trim() || (!!busy && !live)} />
        </View>

        {busy && (
          <View style={st.busy}>
            <ActivityIndicator color={C.accent} />
            <Text style={{ color: C.muted }}>{busy}</Text>
          </View>
        )}
        {notes.length > 0 && !busy && <Text style={{ color: C.success, fontSize: 12 }}>🛡️ {notes.join(' · ')}</Text>}

        <View style={st.grid}>
          {results.map((r, i) => (
            <View key={r.uri} style={[st.card, results.length > 1 && { width: '48%' }]}>
              <Pressable onPress={() => edit(r)}>
                <Image source={{ uri: r.uri }} style={[st.img, { aspectRatio: r.width && r.height ? r.width / r.height : 1 }]} contentFit="cover" />
              </Pressable>
              <View style={st.row}>
                <Button style={{ flex: 1 }} variant="secondary" title="Modifica" onPress={() => edit(r)} />
                <Button
                  style={{ flex: 1 }}
                  variant="secondary"
                  title="Salva"
                  onPress={async () => {
                    await addCreation(r, prompt.slice(0, 40) || `Creazione ${i + 1}`);
                    Alert.alert('Salvata nella Galleria ✨');
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, gap: 12, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface2, borderRadius: R.md, paddingHorizontal: 12, height: 50, borderWidth: 1, borderColor: C.border },
  label: { color: C.muted, fontWeight: '700', fontSize: 13, marginTop: 4 },
  busy: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' },
  card: { width: '100%', gap: 8 },
  img: { width: '100%', borderRadius: R.md, backgroundColor: C.surface2 },
});

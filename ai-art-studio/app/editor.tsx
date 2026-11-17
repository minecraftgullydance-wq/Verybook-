import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Chip, Field, P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { printImage, saveToPhotos, shareImage } from '@/lib/export';
import { enhancePrompt, generateText } from '@/lib/gemini';
import { addCreation, takePendingImage, type WorkImage } from '@/lib/images';
import { runImage } from '@/lib/pipeline';
import { CATEGORIES, effectiveDpi, PRINT_FORMATS, type Tool } from '@/lib/presets';
import { C, R } from '@/lib/theme';

const PRINT_CAT = { id: 'print', label: 'Stampa HD', icon: '🖨️' };

export default function Editor() {
  const { apiKey, settings } = useApp();
  const params = useLocalSearchParams<{ tool?: string }>();
  const [history, setHistory] = useState<WorkImage[]>(() => {
    const p = takePendingImage();
    return p ? [p] : [];
  });
  const [idx, setIdx] = useState(0);
  const [cat, setCat] = useState<string>(params.tool === '__print' ? 'print' : CATEGORIES.find((c) => c.tools.some((t) => t.id === params.tool))?.id ?? 'fix');
  const [busy, setBusy] = useState<string | null>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [asking, setAsking] = useState<Tool | null>(null);
  const [askText, setAskText] = useState('');
  const [improving, setImproving] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [format, setFormat] = useState(PRINT_FORMATS[1]);
  const autoTool = useRef(params.tool && params.tool !== '__print' ? params.tool : null);

  const current = history[idx];
  const original = history[0];

  useEffect(() => {
    if (!current) {
      Alert.alert('Nessuna immagine', 'Torna indietro e seleziona una foto.');
      router.back();
      return;
    }
    // Azione rapida dalla Home: apri subito lo strumento scelto.
    if (autoTool.current) {
      const t = CATEGORIES.flatMap((c) => c.tools).find((x) => x.id === autoTool.current);
      autoTool.current = null;
      if (t) openTool(t);
    }
  }, []);

  function push(img: WorkImage) {
    const next = [...history.slice(0, idx + 1), img];
    setHistory(next);
    setIdx(next.length - 1);
  }

  async function apply(prompt: string, opts: { pro?: boolean; imageSize?: '2K' | '4K'; forcePro?: boolean } = {}) {
    if (!apiKey || !current || busy) return;
    setNotes([]);
    setSuggestions([]);
    try {
      const res = await runImage({
        apiKey,
        settings: opts.forcePro ? { ...settings, preferPro: true } : settings,
        prompt,
        images: [current],
        pro: opts.pro || opts.forcePro,
        imageSize: opts.imageSize,
        onStatus: setBusy,
      });
      push(res.image);
      setNotes(res.notes);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e: any) {
      Alert.alert('Ops', e?.message ?? 'Qualcosa è andato storto.');
    } finally {
      setBusy(null);
    }
  }

  function openTool(t: Tool) {
    if (t.ask) {
      setAskText('');
      setAsking(t);
    } else apply(t.prompt, { pro: t.pro });
  }

  async function confirmAsk() {
    if (!asking || !askText.trim()) return;
    const t = asking;
    setAsking(null);
    await apply(t.prompt.replaceAll('{input}', askText.trim()), { pro: t.pro });
  }

  async function improveAsk() {
    if (!apiKey || !askText.trim()) return;
    setImproving(true);
    try {
      setAskText(await enhancePrompt(apiKey, settings.textModel, askText, true));
    } catch (e: any) {
      Alert.alert('Ops', e.message);
    } finally {
      setImproving(false);
    }
  }

  async function suggest() {
    if (!apiKey || !current) return;
    setBusy('L\'AI sta analizzando la tua immagine…');
    try {
      const raw = await generateText({
        key: apiKey,
        model: settings.textModel,
        images: [current],
        json: true,
        prompt:
          'Sei un direttore artistico. Guarda questa immagine e proponi 5 modifiche creative o migliorative concrete e diverse tra loro (ritocco, luce, stile artistico, composizione). Rispondi in JSON: {"ideas": string[]} con frasi brevi in italiano all\'imperativo.',
      });
      const ideas = JSON.parse(raw)?.ideas;
      setSuggestions(Array.isArray(ideas) ? ideas.slice(0, 5) : []);
    } catch (e: any) {
      Alert.alert('Ops', e?.message ?? 'Analisi non riuscita');
    } finally {
      setBusy(null);
    }
  }

  async function upscale(size: '2K' | '4K') {
    await apply(
      'Upscale and super-resolve this exact image for large-format fine-art printing. Output the SAME image at the highest possible resolution: identical composition, colors, people and identity, nothing added or removed. Reconstruct crisp, realistic micro-detail (skin pores, hair strands, fabric weave, foliage, textures), clean edges, no halos, no oversharpening, no noise, no compression artifacts.',
      { forcePro: true, imageSize: size },
    );
  }

  async function save() {
    if (!current) return;
    try {
      await addCreation(current, 'Opera');
      const ok = await saveToPhotos(current);
      Alert.alert('Salvata ✨', ok ? 'L\'immagine è nella Galleria dell\'app e nelle Foto del telefono.' : 'Salvata nella Galleria dell\'app.');
    } catch (e: any) {
      Alert.alert('Errore', e?.message ?? 'Salvataggio non riuscito');
    }
  }

  const tools = useMemo(() => CATEGORIES.find((c) => c.id === cat)?.tools ?? [], [cat]);
  if (!current) return null;

  const shown = comparing ? original : current;
  const dpi = current.width ? effectiveDpi(current.width, current.height, format.cm) : 0;
  const dpiColor = dpi >= 240 ? C.success : dpi >= 150 ? C.gold : C.danger;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: 'Editor',
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Pressable disabled={idx === 0 || !!busy} onPress={() => setIdx(idx - 1)}>
                <Text style={[st.hdr, idx === 0 && { opacity: 0.3 }]}>↶</Text>
              </Pressable>
              <Pressable disabled={idx >= history.length - 1 || !!busy} onPress={() => setIdx(idx + 1)}>
                <Text style={[st.hdr, idx >= history.length - 1 && { opacity: 0.3 }]}>↷</Text>
              </Pressable>
            </View>
          ),
        }}
      />

      {/* Tela */}
      <Pressable
        style={st.canvas}
        onPressIn={() => idx > 0 && setComparing(true)}
        onPressOut={() => setComparing(false)}
        disabled={!!busy}>
        <Image source={{ uri: shown.uri }} style={StyleSheet.absoluteFill} contentFit="contain" transition={200} />
        {idx > 0 && <Text style={st.badge}>{comparing ? 'ORIGINALE' : 'Tieni premuto per confrontare'}</Text>}
        <Text style={st.res}>
          {current.width}×{current.height}px · v{idx + 1}/{history.length}
        </Text>
        {busy && (
          <View style={st.overlay}>
            <ActivityIndicator size="large" color={C.accent} />
            <Text style={st.busy}>{busy}</Text>
          </View>
        )}
      </Pressable>

      {notes.length > 0 && (
        <Text style={st.notes} numberOfLines={2}>
          🛡️ {notes.join(' · ')}
        </Text>
      )}

      {/* Categorie */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.cats} style={{ flexGrow: 0 }}>
        {[...CATEGORIES, PRINT_CAT, { id: 'ai', label: 'Idee AI', icon: '💡' }].map((c) => (
          <Chip key={c.id} label={`${c.icon} ${c.label}`} active={cat === c.id} onPress={() => setCat(c.id)} />
        ))}
      </ScrollView>

      {/* Pannello strumenti */}
      <View style={st.panel}>
        {cat === 'print' ? (
          <ScrollView contentContainerStyle={{ gap: 10 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {PRINT_FORMATS.map((f) => (
                <Chip key={f.id} label={f.label} active={format.id === f.id} onPress={() => setFormat(f)} />
              ))}
            </ScrollView>
            <Text style={{ color: dpiColor, fontWeight: '700' }}>
              Qualità di stampa in {format.label}: {dpi} DPI {dpi >= 240 ? '— eccellente' : dpi >= 150 ? '— buona (da lontano)' : '— insufficiente, fai l\'upscaling'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button style={{ flex: 1 }} variant="secondary" title="Upscale 2K" onPress={() => upscale('2K')} disabled={!!busy} />
              <Button style={{ flex: 1 }} title="Upscale 4K" onPress={() => upscale('4K')} disabled={!!busy} />
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button style={{ flex: 1 }} variant="secondary" icon="🖨️" title="Stampa" onPress={() => printImage(current, format).catch((e) => Alert.alert('Stampa', e.message))} />
              <Button style={{ flex: 1 }} variant="secondary" icon="📄" title="PDF tipografia" onPress={() => printImage(current, format, true).catch((e) => Alert.alert('PDF', e.message))} />
            </View>
            <P style={{ fontSize: 12 }}>
              L'upscaling AI ricostruisce i dettagli reali (non ingrandisce i pixel). 300 DPI = qualità fotografica da vicino; 150 DPI va bene per poster grandi visti a distanza.
            </P>
          </ScrollView>
        ) : cat === 'ai' ? (
          <ScrollView contentContainerStyle={{ gap: 8 }}>
            {suggestions.length === 0 ? (
              <Button icon="💡" title="Analizza e suggerisci modifiche" onPress={suggest} disabled={!!busy} />
            ) : (
              suggestions.map((s, i) => (
                <Pressable key={i} style={st.idea} onPress={() => apply(s)} disabled={!!busy}>
                  <Text style={{ color: C.text }}>✨ {s}</Text>
                </Pressable>
              ))
            )}
          </ScrollView>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {tools.map((t) => (
              <Pressable key={t.id} style={st.tool} onPress={() => openTool(t)} disabled={!!busy}>
                <Text style={{ fontSize: 28 }}>{t.icon}</Text>
                <Text style={st.toolText} numberOfLines={2}>
                  {t.label}
                </Text>
                {t.pro && <Text style={st.pro}>PRO</Text>}
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Azioni */}
      <View style={st.actions}>
        <Button style={{ flex: 1 }} variant="secondary" icon="💬" title="Comando" onPress={() => openTool(CATEGORIES[5].tools.find((t) => t.id === 'free')!)} disabled={!!busy} />
        <Button style={{ flex: 1 }} variant="secondary" icon="↗" title="Condividi" onPress={() => shareImage(current)} />
        <Button style={{ flex: 1 }} icon="💾" title="Salva" onPress={save} disabled={!!busy} />
      </View>

      {/* Richiesta testo per lo strumento */}
      <Modal visible={!!asking} transparent animationType="slide" onRequestClose={() => setAsking(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={st.modalWrap}>
          <Pressable style={{ flex: 1 }} onPress={() => setAsking(null)} />
          <View style={st.sheet}>
            <Text style={st.sheetTitle}>
              {asking?.icon} {asking?.ask?.title}
            </Text>
            <Field value={askText} onChangeText={setAskText} placeholder={asking?.ask?.placeholder} multiline autoFocus style={{ minHeight: 80 }} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button style={{ flex: 1 }} variant="secondary" icon="🪄" title="Migliora testo" onPress={improveAsk} loading={improving} />
              <Button style={{ flex: 1 }} title="Applica" onPress={confirmAsk} disabled={!askText.trim()} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  hdr: { color: C.text, fontSize: 24, fontWeight: '700' },
  canvas: { flex: 1, margin: 12, borderRadius: R.lg, overflow: 'hidden', backgroundColor: '#07060C' },
  badge: { position: 'absolute', top: 10, alignSelf: 'center', color: '#fff', backgroundColor: '#0009', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, fontSize: 12, overflow: 'hidden' },
  res: { position: 'absolute', bottom: 8, right: 10, color: '#fffa', fontSize: 11, backgroundColor: '#0007', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: '#0B0A12CC', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24 },
  busy: { color: C.text, textAlign: 'center', fontSize: 15 },
  notes: { color: C.success, fontSize: 12, marginHorizontal: 16, marginBottom: 4 },
  cats: { gap: 8, paddingHorizontal: 12, paddingVertical: 6 },
  panel: { height: 200, paddingHorizontal: 12, paddingTop: 6 },
  tool: { width: 96, height: 120, backgroundColor: C.surface, borderRadius: R.md, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', padding: 8, gap: 6 },
  toolText: { color: C.text, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  pro: { position: 'absolute', top: 6, right: 6, color: C.gold, fontSize: 9, fontWeight: '800' },
  idea: { backgroundColor: C.surface, borderRadius: R.sm, padding: 12, borderWidth: 1, borderColor: C.border },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  modalWrap: { flex: 1, backgroundColor: '#0008' },
  sheet: { backgroundColor: C.surface, padding: 20, gap: 14, borderTopLeftRadius: R.lg, borderTopRightRadius: R.lg, paddingBottom: 34 },
  sheetTitle: { color: C.text, fontSize: 18, fontWeight: '700' },
});

import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { P } from '@/components/ui';
import { useApp } from '@/lib/AppContext';
import { listCreations, loadCreation, setPendingImage, type Creation } from '@/lib/images';
import { pickImage } from '@/lib/pick';
import { CATEGORIES } from '@/lib/presets';
import { C, R } from '@/lib/theme';

const QUICK = [
  { tool: 'erase', label: 'Cancella oggetti', icon: '🧽' },
  { tool: 'enhance', label: 'Migliora qualità', icon: '✨' },
  { tool: '__print', label: 'Upscaling stampa', icon: '🖨️' },
  { tool: 'restore', label: 'Restaura antica', icon: '🧓' },
  { tool: 'oil', label: 'Trasforma in quadro', icon: '🖼️' },
  { tool: 'movie', label: 'Crea un poster', icon: '📜' },
  { tool: 'photoreal', label: 'Render fotoreale', icon: '🌐' },
  { tool: 'sepia', label: 'Foto antica', icon: '🕰️' },
];

export default function Studio() {
  const { user } = useApp();
  const [recent, setRecent] = useState<Creation[]>([]);

  useFocusEffect(
    useCallback(() => {
      listCreations().then((c) => setRecent(c.slice(0, 10)));
    }, []),
  );

  async function start(source: 'library' | 'camera', tool?: string) {
    const img = await pickImage(source);
    if (!img) return;
    setPendingImage(img);
    router.push({ pathname: '/editor', params: tool ? { tool } : {} });
  }

  async function reopen(c: Creation) {
    setPendingImage(await loadCreation(c));
    router.push('/editor');
  }

  const toolCount = CATEGORIES.reduce((n, c) => n + c.tools.length, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={st.wrap}>
        <Text style={st.hello}>Ciao {user?.name?.split(' ')[0] ?? ''} 👋</Text>
        <Text style={st.title}>Cosa creiamo oggi?</Text>

        <Pressable onPress={() => start('library')}>
          <LinearGradient colors={['#5B2A9E', '#B4447A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.hero}>
            <Text style={st.heroIcon}>🖼️</Text>
            <Text style={st.heroTitle}>Carica un'immagine</Text>
            <Text style={st.heroSub}>{toolCount}+ strumenti AI: ritocco, quadri, poster, luce, stampa HD</Text>
          </LinearGradient>
        </Pressable>

        <View style={st.row}>
          <Pressable style={st.half} onPress={() => start('camera')}>
            <Text style={st.halfIcon}>📷</Text>
            <Text style={st.halfText}>Scatta foto</Text>
          </Pressable>
          <Pressable style={st.half} onPress={() => router.push('/create')}>
            <Text style={st.halfIcon}>✨</Text>
            <Text style={st.halfText}>Crea da zero</Text>
          </Pressable>
        </View>

        <Text style={st.section}>Azioni rapide</Text>
        <View style={st.grid}>
          {QUICK.map((q) => (
            <Pressable key={q.tool} style={st.quick} onPress={() => start('library', q.tool)}>
              <Text style={{ fontSize: 26 }}>{q.icon}</Text>
              <Text style={st.quickText}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        {recent.length > 0 && (
          <>
            <Text style={st.section}>Le tue ultime opere</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {recent.map((c) => (
                <Pressable key={c.id} onPress={() => reopen(c)}>
                  <Image source={{ uri: c.uri }} style={st.thumb} contentFit="cover" />
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        <P style={{ fontSize: 12, marginTop: 8 }}>
          Ogni risultato passa dal "Guardiano anatomico" (attivabile in Impostazioni) che controlla mani, volti e arti e corregge
          automaticamente i difetti.
        </P>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 20, gap: 14, paddingBottom: 40 },
  hello: { color: C.muted, fontSize: 16 },
  title: { color: C.text, fontSize: 28, fontWeight: '800', marginBottom: 6 },
  hero: { borderRadius: R.lg, padding: 22, gap: 6, minHeight: 160, justifyContent: 'flex-end' },
  heroIcon: { fontSize: 40 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
  heroSub: { color: '#F3E6FF', fontSize: 14 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: 16, borderWidth: 1, borderColor: C.border, gap: 6 },
  halfIcon: { fontSize: 26 },
  halfText: { color: C.text, fontWeight: '700', fontSize: 16 },
  section: { color: C.text, fontSize: 18, fontWeight: '700', marginTop: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  quick: { width: '48%', flexGrow: 1, backgroundColor: C.surface, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.border, gap: 6 },
  quickText: { color: C.text, fontWeight: '600' },
  thumb: { width: 110, height: 140, borderRadius: R.sm, backgroundColor: C.surface2 },
});

import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Chip, P } from '@/components/ui';
import { shareImage } from '@/lib/export';
import { deleteCreation, listCreations, loadCreation, setPendingImage, updateCreation, type Creation } from '@/lib/images';
import { C, R } from '@/lib/theme';

export default function Gallery() {
  const [items, setItems] = useState<Creation[]>([]);
  const [onlyFav, setOnlyFav] = useState(false);

  const refresh = useCallback(() => {
    listCreations().then(setItems);
  }, []);
  useFocusEffect(refresh);

  async function open(c: Creation) {
    setPendingImage(await loadCreation(c));
    router.push('/editor');
  }

  function menu(c: Creation) {
    Alert.alert(c.title, `${c.width}×${c.height}px · ${new Date(c.createdAt).toLocaleString('it-IT')}`, [
      { text: 'Modifica', onPress: () => open(c) },
      { text: c.favorite ? 'Togli dai preferiti' : 'Aggiungi ai preferiti', onPress: async () => (await updateCreation(c.id, { favorite: !c.favorite }), refresh()) },
      { text: 'Condividi', onPress: async () => shareImage(await loadCreation(c)) },
      { text: 'Elimina', style: 'destructive', onPress: async () => (await deleteCreation(c.id), refresh()) },
      { text: 'Annulla', style: 'cancel' },
    ]);
  }

  const data = onlyFav ? items.filter((i) => i.favorite) : items;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={st.filters}>
        <Chip label={`Tutte (${items.length})`} active={!onlyFav} onPress={() => setOnlyFav(false)} />
        <Chip label="❤️ Preferite" active={onlyFav} onPress={() => setOnlyFav(true)} />
      </View>
      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ padding: 12, gap: 10, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={st.empty}>
            <Text style={{ fontSize: 48 }}>🖼️</Text>
            <Text style={st.emptyTitle}>La tua galleria è vuota</Text>
            <P style={{ textAlign: 'center' }}>Le opere che salvi dall'editor o da "Crea" compariranno qui.</P>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={st.item} onPress={() => open(item)} onLongPress={() => menu(item)}>
            <Image source={{ uri: item.uri }} style={st.img} contentFit="cover" />
            {item.favorite && <Text style={st.fav}>❤️</Text>}
            <Pressable style={st.more} onPress={() => menu(item)} hitSlop={10}>
              <Text style={{ color: '#fff', fontSize: 18 }}>⋯</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}

const st = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 12 },
  item: { flex: 1, maxWidth: '50%', aspectRatio: 3 / 4, borderRadius: R.md, overflow: 'hidden', backgroundColor: C.surface2 },
  img: { width: '100%', height: '100%' },
  fav: { position: 'absolute', top: 8, left: 8 },
  more: { position: 'absolute', top: 6, right: 6, backgroundColor: '#0008', borderRadius: 999, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 30, marginTop: 80 },
  emptyTitle: { color: C.text, fontSize: 20, fontWeight: '700' },
});

import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '@/lib/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Ops!' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Questa pagina non esiste.</Text>
        <Link href="/" style={styles.link}>
          Torna allo Studio
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: C.bg },
  title: { fontSize: 20, fontWeight: 'bold', color: C.text },
  link: { marginTop: 15, paddingVertical: 15, color: C.accent, fontSize: 16 },
});

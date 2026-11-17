import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { C } from '@/lib/theme';

const icon = (glyph: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{glyph}</Text>
);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.border },
        headerStyle: { backgroundColor: C.bg },
        headerTintColor: C.text,
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Studio', headerShown: false, tabBarIcon: icon('🎨') }} />
      <Tabs.Screen name="create" options={{ title: 'Crea', tabBarIcon: icon('✨') }} />
      <Tabs.Screen name="gallery" options={{ title: 'Galleria', tabBarIcon: icon('🖼️') }} />
      <Tabs.Screen name="settings" options={{ title: 'Impostazioni', tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}

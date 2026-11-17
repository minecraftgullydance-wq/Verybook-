import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { C, R } from '@/lib/theme';

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
  icon,
}: {
  title: string;
  onPress?: PressableProps['onPress'];
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: string;
}) {
  const content = (
    <View style={s.btnInner}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#1A1028' : C.text} />
      ) : (
        <Text style={[s.btnText, variant === 'primary' && { color: '#1A1028' }, variant === 'danger' && { color: C.danger }]}>
          {icon ? `${icon}  ` : ''}
          {title}
        </Text>
      )}
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [s.btn, variant !== 'primary' && s[variant], (disabled || loading) && { opacity: 0.5 }, pressed && { opacity: 0.8 }, style]}>
      {variant === 'primary' ? (
        <LinearGradient colors={[C.accent, C.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.grad}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: '#1A1028' }]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label?: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={C.muted} {...rest} style={[s.input, style]} />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function H1({ children }: { children: React.ReactNode }) {
  return <Text style={s.h1}>{children}</Text>;
}

export function P({ children, style }: { children: React.ReactNode; style?: any }) {
  return <Text style={[s.p, style]}>{children}</Text>;
}

const s = StyleSheet.create({
  btn: { borderRadius: R.md, overflow: 'hidden', minHeight: 50 },
  grad: { flex: 1, borderRadius: R.md },
  btnInner: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnText: { color: C.text, fontSize: 16, fontWeight: '700' },
  secondary: { backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.danger },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: C.surface2, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.accent, borderColor: C.accent },
  chipText: { color: C.text, fontSize: 14, fontWeight: '600' },
  label: { color: C.muted, fontSize: 13, fontWeight: '600' },
  input: { backgroundColor: C.surface2, borderColor: C.border, borderWidth: 1, borderRadius: R.sm, color: C.text, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  card: { backgroundColor: C.surface, borderRadius: R.lg, padding: 18, borderWidth: 1, borderColor: C.border, gap: 12 },
  h1: { color: C.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  p: { color: C.muted, fontSize: 15, lineHeight: 22 },
});

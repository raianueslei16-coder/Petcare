import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../theme';

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, style, small }) {
  const filled = variant === 'primary';
  const bg = filled ? colors.primary : variant === 'soft' ? colors.soft : colors.white;
  const fg = filled ? colors.white : variant === 'soft' ? colors.text : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        s.btn,
        small && { paddingVertical: 9 },
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.primary },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={s.row}>
          {icon ? <Feather name={icon} size={16} color={fg} style={{ marginRight: 8 }} /> : null}
          <Text style={[s.btnText, { color: fg }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Input({ label, icon, style, inputStyle, ...props }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={[s.input, focus && s.inputFocus]}>
        {icon ? <Feather name={icon} size={18} color={colors.muted} style={{ marginRight: 10 }} /> : null}
        <TextInput
          placeholderTextColor="#A9A3A8"
          style={[s.inputText, inputStyle]}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          {...props}
        />
      </View>
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function IconBubble({ name, lib = 'feather', size = 20, box = 44 }) {
  const Icon = lib === 'mci' ? MaterialCommunityIcons : Feather;
  return (
    <View style={{ width: box, height: box, borderRadius: radius.md, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size} color={colors.primary} />
    </View>
  );
}

export function Badge({ status }) {
  const map = {
    Confirmado: { bg: colors.successBg, fg: colors.success },
    Pendente: { bg: colors.warningBg, fg: colors.warningText },
    Agendado: { bg: '#FFC9D4', fg: colors.primary },
  };
  const c = map[status] || map.Agendado;
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill }}>
      <Text style={{ color: c.fg, fontSize: 11, fontWeight: '600' }}>{status}</Text>
    </View>
  );
}

/** Barra vermelha de topo (título + voltar + ações à direita). */
export function TopBar({ title, subtitle, onBack, right, children }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.top, { paddingTop: insets.top + 10 }]}>
      <View style={s.row}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={10} style={{ marginRight: 12 }}>
            <Feather name="arrow-left" size={22} color="#fff" />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          {typeof title === 'string' ? <Text style={s.topTitle}>{title}</Text> : title}
          {subtitle ? <Text style={s.topSub}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

export function EmptyState({ icon = 'paw', text }) {
  return (
    <View style={{ alignItems: 'center', padding: 24 }}>
      <MaterialCommunityIcons name={icon} size={36} color={colors.border} />
      <Text style={{ color: colors.muted, marginTop: 8, textAlign: 'center' }}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { borderRadius: radius.pill, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 15, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.softer, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 12, height: 48 },
  inputFocus: { borderColor: colors.primary, backgroundColor: '#FFF4F6' },
  inputText: { flex: 1, fontSize: 15, color: colors.text, height: '100%' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 16, ...shadow },
  top: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingBottom: 14 },
  topTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  topSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  h2: { fontSize: 17, fontWeight: '700', color: colors.primary },
});

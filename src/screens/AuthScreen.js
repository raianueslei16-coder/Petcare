import React, { useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Input, Card } from '../components';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../context/AppContext';

const PERKS = [
  { icon: 'shield-check-outline', title: 'Profissionais Verificados', text: 'Cuidadores e veterinários certificados' },
  { icon: 'credit-card-outline', title: 'Pagamento Seguro', text: 'Transações protegidas no aplicativo' },
  { icon: 'chat-processing-outline', title: 'Chat Direto', text: 'Converse com os profissionais em tempo real' },
];

/** Login e cadastro na mesma tela, como no protótipo. */
export default function AuthScreen() {
  const { signIn, signUp } = useApp();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const isLogin = mode === 'login';

  const submit = async () => {
    const missing = isLogin ? !form.email || !form.password : !form.name || !form.email || !form.phone || !form.password;
    if (missing) return Alert.alert('Preencha este campo', 'Complete todos os campos para continuar.');
    setLoading(true);
    try {
      isLogin ? await signIn(form) : await signUp(form);
    } catch (e) {
      Alert.alert('Ops', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[st.hero, { paddingTop: insets.top + 24 }]}>
          <Image source={require('../../assets/logo.png')} style={st.logo} />
          <Text style={st.brand}>PetCare</Text>
          <Text style={st.tag}>Cuidando do seu pet com amor</Text>
        </View>

        <View style={{ padding: 16 }}>
          <Card style={{ padding: 20 }}>
            <Text style={st.title}>{isLogin ? 'Bem-vindo de volta!' : 'Criar conta'}</Text>
            {!isLogin && <Input label="Nome completo" icon="user" value={form.name} onChangeText={set('name')} placeholder="Seu nome" />}
            <Input label="E-mail" icon="mail" value={form.email} onChangeText={set('email')} placeholder="seu@email.com" autoCapitalize="none" keyboardType="email-address" />
            {!isLogin && <Input label="Telefone" icon="phone" value={form.phone} onChangeText={set('phone')} placeholder="(11) 99999-9999" keyboardType="phone-pad" />}
            <Input label="Senha" icon="lock" value={form.password} onChangeText={set('password')} placeholder="••••••••" secureTextEntry />
            <Button title={isLogin ? 'Entrar' : 'Criar conta'} onPress={submit} loading={loading} style={{ marginTop: 8 }} />
            <Pressable onPress={() => setMode(isLogin ? 'register' : 'login')} style={{ alignItems: 'center', marginTop: 18 }}>
              <Text style={{ color: colors.primary, fontWeight: '600', fontSize: 13 }}>
                {isLogin ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Faça login'}
              </Text>
            </Pressable>
          </Card>

          {PERKS.map((p) => (
            <View key={p.title} style={st.perk}>
              <MaterialCommunityIcons name={p.icon} size={20} color={colors.primary} />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={st.perkTitle}>{p.title}</Text>
                <Text style={st.perkText}>{p.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: colors.primary, alignItems: 'center', paddingBottom: 28 },
  logo: { width: 84, height: 84, borderRadius: 42, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  brand: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 10 },
  tag: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 2 },
  title: { color: colors.primary, fontSize: 19, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  perk: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.md, padding: 14, marginTop: 12, ...shadow },
  perkTitle: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  perkText: { color: colors.muted, fontSize: 12, marginTop: 2 },
});

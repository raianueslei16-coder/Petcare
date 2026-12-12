import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TopBar, Card, Input, Button } from '../components';
import { colors } from '../theme';
import { useApp } from '../context/AppContext';

const BENEFITS = [
  'Acesso a milhares de clientes em sua região',
  'Sistema de agendamento e pagamento integrado',
  'Construa sua reputação com avaliações',
  'Suporte dedicado 24/7',
];

export default function ProfessionalRegisterScreen({ navigation }) {
  const { becomeProfessional } = useApp();
  const [form, setForm] = useState({ type: 'caregiver', address: '', years: '', specialty: '' });
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.address.trim() || !form.years.trim() || !form.specialty.trim()) {
      return Alert.alert('Preencha este campo', 'Todos os campos com * são obrigatórios.');
    }
    setLoading(true);
    try {
      await becomeProfessional(form);
      navigation.replace('ProfessionalDashboard');
    } catch (e) {
      Alert.alert('Ops', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ backgroundColor: colors.primary, alignItems: 'center', paddingTop: 56, paddingBottom: 24 }}>
        <Text style={{ color: '#fff', fontSize: 21, fontWeight: '800' }}>Cadastro de Profissional</Text>
        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 4 }}>Complete suas informações</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => navigation.goBack()} style={{ marginBottom: 12 }}>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>← Voltar</Text>
        </Pressable>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Feather name="user" size={18} color={colors.primary} />
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16, marginLeft: 8 }}>Dados Profissionais</Text>
          </View>
          <Text style={{ fontSize: 13, fontWeight: '600', marginBottom: 6 }}>Atuo como *</Text>
          <View style={{ flexDirection: 'row', marginBottom: 14 }}>
            {[['caregiver', 'Cuidador'], ['vet', 'Veterinário']].map(([id, label]) => (
              <Pressable key={id} onPress={() => set('type')(id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, marginRight: id === 'caregiver' ? 10 : 0, borderColor: form.type === id ? colors.primary : colors.border, backgroundColor: form.type === id ? colors.softer : '#fff' }}>
                <Text style={{ fontWeight: '700', color: form.type === id ? colors.primary : colors.muted }}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Input label="Endereço *" icon="map-pin" value={form.address} onChangeText={set('address')} placeholder="Rua, número, bairro" />
          <Input label="Anos de Experiência *" icon="star" value={form.years} onChangeText={set('years')} placeholder="Quantos anos de experiência" keyboardType="number-pad" />
          <Input label="Especialidade *" value={form.specialty} onChangeText={set('specialty')} placeholder="Ex: Cães de grande porte, Gatos, etc." />
        </Card>
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 16, marginBottom: 12 }}>Benefícios da plataforma</Text>
          {BENEFITS.map((b) => (
            <View key={b} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 6 }}>
              <Feather name="check" size={16} color={colors.primary} />
              <Text style={{ marginLeft: 12, fontSize: 13, flex: 1 }}>{b}</Text>
            </View>
          ))}
        </Card>
        <Button title="Finalizar Cadastro" onPress={submit} loading={loading} style={{ marginTop: 16 }} />
      </ScrollView>
    </View>
  );
}

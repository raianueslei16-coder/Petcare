import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TopBar, Card, Input, Button } from '../components';
import { colors, radius } from '../theme';
import { sendPayment } from '../services/api';
import { useApp } from '../context/AppContext';
import { conversationIdFor } from '../services/chat';

const METHODS = [
  { id: 'credit', icon: 'credit-card', title: 'Cartão de Crédito', sub: 'Visa, Mastercard, Elo' },
  { id: 'debit', icon: 'credit-card', title: 'Cartão de Débito', sub: 'Pagamento instantâneo' },
  { id: 'pix', icon: 'dollar-sign', title: 'PIX', sub: 'Aprovação imediata' },
];

const maskCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const maskExp = (v) => v.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(\d)/, '$1/$2');
const brl = (n) => `R$ ${Number(n).toFixed(2)}`;

export default function PaymentScreen({ navigation, route }) {
  const { professional, serviceTitle } = route.params;
  const { addAppointment, user } = useApp();
  const [method, setMethod] = useState('credit');
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const set = (k, fn = (v) => v) => (v) => setCard((c) => ({ ...c, [k]: fn(v) }));

  const total = professional.price;
  const pay = async () => {
    if (method !== 'pix' && (card.number.length < 19 || !card.name.trim() || card.exp.length < 5 || card.cvv.length < 3)) {
      return Alert.alert('Preencha este campo', 'Confira os dados do cartão.');
    }
    setLoading(true);
    try {
      await sendPayment({ method, amount: total });
      await addAppointment({
        title: serviceTitle,
        professional: { id: professional.id, name: professional.name, type: professional.type },
        status: 'Agendado',
        date: new Date(Date.now() + 86400000).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: '09:00',
        place: null,
        conversationId: conversationIdFor(user.id, professional.id),
      });
      navigation.replace('PaymentSuccess', { professional: professional.name, serviceTitle, total });
    } catch (e) {
      Alert.alert('Pagamento não concluído', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title="Pagamento" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Card>
          <Text style={st.h}>Resumo do Serviço</Text>
          <Line a="Profissional" b={professional.name} />
          <Line a="Tipo de serviço" b={serviceTitle} />
          <View style={st.hr} />
          <View style={st.between}>
            <Text style={{ fontWeight: '700' }}>Valor Total</Text>
            <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 17 }}>{brl(total)}</Text>
          </View>
          <View style={st.split}>
            <Text style={{ fontSize: 11, color: colors.muted, marginBottom: 6 }}>Composição do valor:</Text>
            <Line a="Profissional recebe (70%)" b={brl(total * 0.7)} small />
            <Line a="Taxa da plataforma (30%)" b={brl(total * 0.3)} small />
          </View>
        </Card>

        <Card style={{ marginTop: 16 }}>
          <Text style={st.h}>Forma de Pagamento</Text>
          {METHODS.map((m) => {
            const on = method === m.id;
            return (
              <Pressable key={m.id} onPress={() => setMethod(m.id)} style={[st.method, on && st.methodOn]}>
                <Feather name={m.icon} size={20} color={on ? '#fff' : colors.text} />
                <View style={{ marginLeft: 14 }}>
                  <Text style={{ fontWeight: '700', color: on ? '#fff' : colors.primary }}>{m.title}</Text>
                  <Text style={{ fontSize: 12, color: on ? 'rgba(255,255,255,0.9)' : colors.muted }}>{m.sub}</Text>
                </View>
              </Pressable>
            );
          })}
        </Card>

        {method !== 'pix' ? (
          <Card style={{ marginTop: 16 }}>
            <Text style={st.h}>Dados do Cartão</Text>
            <Input label="Número do cartão" icon="credit-card" value={card.number} onChangeText={set('number', maskCard)} placeholder="0000 0000 0000 0000" keyboardType="number-pad" />
            <Input label="Nome no cartão" value={card.name} onChangeText={set('name', (v) => v.toUpperCase())} placeholder="NOME COMPLETO" autoCapitalize="characters" />
            <View style={{ flexDirection: 'row' }}>
              <Input label="Validade" icon="calendar" value={card.exp} onChangeText={set('exp', maskExp)} placeholder="MM/AA" keyboardType="number-pad" style={{ flex: 1, marginRight: 10 }} />
              <Input label="CVV" icon="lock" value={card.cvv} onChangeText={set('cvv', (v) => v.replace(/\D/g, '').slice(0, 4))} placeholder="123" keyboardType="number-pad" secureTextEntry style={{ flex: 1 }} />
            </View>
            <Button title={`Pagar ${brl(total)}`} icon="lock" onPress={pay} loading={loading} />
          </Card>
        ) : (
          <Card style={{ marginTop: 16 }}>
            <Text style={st.h}>Pagar com PIX</Text>
            <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 14 }}>O QR Code será gerado pelo back-end. Ao confirmar, o pagamento é aprovado na hora (simulação).</Text>
            <Button title={`Gerar PIX de ${brl(total)}`} icon="lock" onPress={pay} loading={loading} />
          </Card>
        )}

        <View style={st.secure}>
          <Feather name="lock" size={16} color={colors.primary} />
          <View style={{ marginLeft: 10, flex: 1 }}>
            <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 13 }}>Pagamento Seguro</Text>
            <Text style={{ color: colors.muted, fontSize: 11, marginTop: 2 }}>Suas informações são criptografadas e protegidas. O pagamento só será liberado ao profissional após a confirmação do serviço.</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const Line = ({ a, b, small }) => (
  <View style={[st.between, { marginVertical: 4 }]}>
    <Text style={{ color: colors.muted, fontSize: small ? 11 : 13 }}>{a}</Text>
    <Text style={{ fontWeight: small ? '400' : '700', fontSize: small ? 11 : 13 }}>{b}</Text>
  </View>
);

const st = StyleSheet.create({
  h: { color: colors.primary, fontWeight: '700', fontSize: 16, marginBottom: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hr: { height: 1, backgroundColor: '#EEE', marginVertical: 10 },
  split: { backgroundColor: colors.soft, borderRadius: radius.md, padding: 12, marginTop: 12 },
  method: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.soft, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 10 },
  methodOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  secure: { flexDirection: 'row', backgroundColor: colors.soft, borderRadius: radius.md, padding: 14, marginTop: 16, borderWidth: 1, borderColor: colors.border },
});

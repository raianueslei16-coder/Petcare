import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card } from '../components';
import { colors, radius } from '../theme';

export default function PaymentSuccessScreen({ navigation, route }) {
  const { professional, serviceTitle, total } = route.params;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: 20 }}>
      <Card style={{ alignItems: 'center', padding: 24 }}>
        <View style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center' }}>
          <Feather name="check" size={34} color="#fff" />
        </View>
        <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 19, marginTop: 16 }}>Pagamento Confirmado!</Text>
        <Text style={{ color: colors.muted, textAlign: 'center', marginTop: 10, lineHeight: 20 }}>
          Seu agendamento com {professional} foi confirmado e o pagamento processado com sucesso.
        </Text>
        <View style={{ alignSelf: 'stretch', backgroundColor: colors.soft, borderRadius: radius.md, padding: 14, marginTop: 18 }}>
          {[['Profissional', professional], ['Serviço', serviceTitle]].map(([a, b]) => (
            <View key={a} style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 }}>
              <Text style={{ color: colors.muted, fontSize: 13 }}>{a}</Text><Text style={{ fontWeight: '700', fontSize: 13 }}>{b}</Text>
            </View>
          ))}
          <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '700' }}>Total pago</Text>
            <Text style={{ color: colors.primary, fontWeight: '800' }}>R$ {Number(total).toFixed(2)}</Text>
          </View>
        </View>
        <Text style={{ color: colors.muted, fontSize: 11, textAlign: 'center', marginTop: 14 }}>Você receberá uma confirmação por e-mail com os detalhes do agendamento.</Text>
        <Button title="Ver meus agendamentos" onPress={() => navigation.navigate('Main', { screen: 'Agendamentos' })} style={{ alignSelf: 'stretch', marginTop: 18 }} />
      </Card>
    </View>
  );
}

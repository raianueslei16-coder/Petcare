import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { TopBar, Button, EmptyState } from '../components';
import { colors, radius, shadow } from '../theme';
import { getProfessionals } from '../services/api';

/** Lista de profissionais por tipo de serviço (cuidador, veterinário, passeador, transporte). */
export default function CaregiversScreen({ navigation, route }) {
  const { type, title } = route.params;
  const [list, setList] = useState(null);

  useEffect(() => {
    getProfessionals(type).then(setList);
  }, [type]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title={title} subtitle="Profissionais disponíveis" onBack={() => navigation.goBack()} />
      {!list ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<EmptyState text="Nenhum profissional disponível agora." />}
          renderItem={({ item }) => (
            <View style={st.card}>
              <View style={st.row}>
                <View style={st.avatar}><Feather name="user" size={20} color={colors.primary} /></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontWeight: '700', fontSize: 15 }}>{item.name}</Text>
                  <Text style={{ color: colors.muted, fontSize: 12 }}>{item.specialty}</Text>
                  <View style={[st.row, { marginTop: 3 }]}>
                    <MaterialCommunityIcons name="star" size={14} color={colors.primary} />
                    <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700', marginLeft: 2 }}>{item.rating.toFixed(1)}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}> • {item.years} anos</Text>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>R$ {item.price}</Text>
                  <Text style={{ color: colors.primary, fontSize: 11 }}>por visita</Text>
                </View>
              </View>
              <View style={[st.row, { marginTop: 12 }]}>
                <Button title="Chat" variant="outline" icon="message-circle" small style={{ flex: 1, marginRight: 8 }} onPress={() => navigation.navigate('Chat', { professional: item })} />
                <Button title="Contratar" small style={{ flex: 1 }} onPress={() => navigation.navigate('Payment', { professional: item, serviceTitle: item.type === 'vet' ? 'Consulta Veterinária' : 'Cuidador a domicílio' })} />
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  card: { backgroundColor: colors.soft, borderRadius: radius.lg, padding: 14, marginBottom: 12, ...shadow },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFC9D4', alignItems: 'center', justifyContent: 'center' },
});

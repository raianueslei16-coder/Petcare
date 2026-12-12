import React from 'react';
import { View, Text, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { HomeHeader } from './HomeScreen';
import { Button, Card, EmptyState } from '../components';
import { colors, radius } from '../theme';
import { useApp } from '../context/AppContext';
import { SPECIES } from '../data/mock';

export default function ProfileScreen({ navigation }) {
  const { user, pets, signOut } = useApp();
  const confirmLogout = () =>
    Alert.alert('Sair', 'Deseja sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: signOut },
    ]);
  const soon = (t) => () => Alert.alert(t, 'Esta área será implementada em breve.');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HomeHeader navigation={navigation} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <View style={st.avatar}><Feather name="user" size={34} color={colors.primary} /></View>
          <Text style={st.name}>{user?.name}</Text>
          <Text style={{ color: colors.muted, fontSize: 13 }}>{user?.email}</Text>
        </View>

        <Card style={{ marginTop: 14 }}>
          <Text style={st.section}>Meus Pets</Text>
          {pets.length === 0 ? (
            <View style={st.petRow}>
              <MaterialCommunityIcons name="paw" size={18} color={colors.primary} />
              <Text style={{ color: colors.muted, marginLeft: 10 }}>Nenhum pet cadastrado ainda</Text>
            </View>
          ) : (
            pets.map((p) => {
              const sp = SPECIES.find((s) => s.id === p.species);
              return (
                <View key={p.id} style={st.petRow}>
                  <View style={[st.petDot, { borderColor: p.color }]}>
                    <MaterialCommunityIcons name={sp?.icon || 'paw'} size={16} color={colors.primary} />
                  </View>
                  <View style={{ marginLeft: 10 }}>
                    <Text style={{ fontWeight: '700', fontSize: 14 }}>{p.name}</Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>{sp?.label}{p.age ? ` • ${p.age} anos` : ''}</Text>
                  </View>
                </View>
              );
            })
          )}
          <Button title={pets.length ? 'Adicionar outro pet' : 'Gerenciar Pets'} onPress={() => navigation.navigate('PetForm')} style={{ marginTop: 6 }} />
        </Card>

        <Card style={{ marginTop: 14, paddingVertical: 6 }}>
          {[['Configurações', soon('Configurações')], ['Histórico de Pagamentos', soon('Histórico de Pagamentos')], ['Ajuda e Suporte', soon('Ajuda e Suporte')]].map(([t, fn]) => (
            <Pressable key={t} onPress={fn} style={st.item}><Text style={st.itemText}>{t}</Text></Pressable>
          ))}
          <Pressable onPress={confirmLogout} style={st.item}><Text style={[st.itemText, { color: colors.primary }]}>Sair</Text></Pressable>
        </Card>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  avatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.primary, fontSize: 19, fontWeight: '700', marginTop: 10 },
  section: { color: colors.primary, fontWeight: '700', fontSize: 15, marginBottom: 10 },
  petRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.soft, borderRadius: radius.md, padding: 12, marginBottom: 10 },
  petDot: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  item: { paddingVertical: 14, paddingHorizontal: 4 },
  itemText: { fontSize: 15, fontWeight: '600', color: colors.text },
});

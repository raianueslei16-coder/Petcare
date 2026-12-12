import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { HomeHeader } from './HomeScreen';
import { Badge, Button, EmptyState } from '../components';
import { colors, radius, shadow } from '../theme';
import { useApp } from '../context/AppContext';
import { conversationIdFor } from '../services/chat';

export default function AppointmentsScreen({ navigation }) {
  const { appointments, user } = useApp();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <HomeHeader navigation={navigation} />
      <FlatList
        data={appointments}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Text style={st.title}>Meus Agendamentos</Text>}
        ListEmptyComponent={<EmptyState icon="calendar-blank-outline" text="Você ainda não tem agendamentos. Contrate um profissional na tela inicial." />}
        renderItem={({ item, index }) => (
          <View style={[st.card, index === 0 && { borderLeftWidth: 4, borderLeftColor: colors.primary }]}>
            <View style={st.between}>
              <Text style={st.name}>{item.title}</Text>
              <Badge status={item.status} />
            </View>
            <Text style={st.pro}>{item.professional?.name}</Text>
            <View style={st.meta}>
              <Meta icon="calendar" text={item.date} />
              <Meta icon="clock" text={item.time} />
              {item.place ? <Meta icon="map-pin" text={item.place} /> : null}
            </View>
            <Button
              title="Conversar com o profissional"
              icon="message-circle"
              variant="outline"
              small
              style={{ marginTop: 12 }}
              onPress={() => navigation.navigate('Chat', {
                professional: item.professional,
                conversationId: item.conversationId || conversationIdFor(user.id, item.professional.id),
              })}
            />
          </View>
        )}
      />
    </View>
  );
}

const Meta = ({ icon, text }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 14 }}>
    <Feather name={icon} size={13} color={colors.muted} />
    <Text style={{ color: colors.muted, fontSize: 12, marginLeft: 4 }}>{text}</Text>
  </View>
);

const st = StyleSheet.create({
  title: { color: colors.primary, fontSize: 19, fontWeight: '700', marginBottom: 14 },
  card: { backgroundColor: '#fff', borderRadius: radius.md, padding: 14, marginBottom: 12, ...shadow },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '700', fontSize: 15, color: colors.text },
  pro: { color: colors.muted, fontSize: 12, marginTop: 2 },
  meta: { flexDirection: 'row', marginTop: 10, flexWrap: 'wrap' },
});

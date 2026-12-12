import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Badge, IconBubble, Button } from '../components';
import { conversationIdFor } from '../services/chat';
import { colors, radius } from '../theme';
import { getProfessionalDashboard, updateAppointmentStatus } from '../services/api';
import { useApp } from '../context/AppContext';

const TABS = ['Dashboard', 'Agendamentos', 'Ganhos'];
const brl = (n) => `R$ ${Number(n).toFixed(2)}`;

export default function ProfessionalDashboardScreen({ navigation }) {
  const { user } = useApp();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('Dashboard');
  const [data, setData] = useState(null);
  const [statuses, setStatuses] = useState({});

  useEffect(() => { getProfessionalDashboard(user.id).then(setData); }, []);
  const status = (a) => statuses[a.id] || a.status;
  const today = data?.appointments.slice(0, 2) ?? [];
  const setAppStatus = (a, next) => {
    setStatuses((s) => ({ ...s, [a.id]: next }));
    updateAppointmentStatus(a.id, next).catch(() => setStatuses((s) => ({ ...s, [a.id]: a.status })));
  };
  const openChat = (a) => navigation.navigate('Chat', {
    asProfessional: true,
    professional: { id: a.ownerId, name: a.owner, type: 'tutor' },
    conversationId: conversationIdFor(a.ownerId, user.id),
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ backgroundColor: colors.primary, paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ color: '#fff', fontSize: 19, fontWeight: '800' }}>Olá, {user?.name}!</Text>
          <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{user?.professional?.type === 'vet' ? 'Veterinário' : 'Cuidador'} Profissional</Text>
        </View>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}><Feather name="x" size={22} color="#fff" /></Pressable>
      </View>
      <View style={st.tabs}>
        {TABS.map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[st.tab, tab === t && st.tabOn]}>
            <Text style={{ fontWeight: '600', color: tab === t ? colors.primary : colors.text, fontSize: 13 }}>{t}</Text>
          </Pressable>
        ))}
      </View>

      {!data ? <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} /> : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {tab === 'Dashboard' && (
            <>
              <View style={{ flexDirection: 'row' }}>
                <Stat icon="star" label="Avaliação" value={`${data.earnings.rating}`} extra={`(${data.earnings.reviews})`} style={{ marginRight: 12 }} />
                <Stat icon="check" label="Trabalhos" value={`${data.earnings.jobs}`} />
              </View>
              <Stat icon="dollar-sign" label="Este Mês" value={brl(data.earnings.month)} style={{ marginTop: 12 }} />

              <Card style={{ marginTop: 16 }}>
                <View style={st.between}>
                  <Text style={st.h}>Hoje</Text>
                  <View style={st.count}><Text style={{ color: colors.primary, fontSize: 11, fontWeight: '600' }}>{today.length} agendamentos</Text></View>
                </View>
                {today.map((a) => <Job key={a.id} a={a} status={status(a)} onChat={() => openChat(a)} />)}
              </Card>

              <Card style={{ marginTop: 16 }}>
                <Text style={st.h}>Ações Rápidas</Text>
                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  <Pressable onPress={() => setTab('Agendamentos')} style={[st.quick, { marginRight: 12 }]}>
                    <Feather name="calendar" size={20} color={colors.primary} /><Text style={st.quickText}>Ver Agenda</Text>
                  </Pressable>
                  <Pressable onPress={() => navigation.goBack()} style={st.quick}>
                    <Feather name="user" size={20} color={colors.primary} /><Text style={st.quickText}>Meu Perfil</Text>
                  </Pressable>
                </View>
              </Card>
            </>
          )}

          {tab === 'Agendamentos' && (
            <>
              <Text style={[st.h, { marginBottom: 12 }]}>Próximos Agendamentos</Text>
              {data.appointments.map((a) => (
                <Card key={a.id} style={{ marginBottom: 14 }}>
                  <Job a={a} status={status(a)} bare onChat={() => openChat(a)} />
                  {status(a) === 'Pendente' && (
                    <View style={{ flexDirection: 'row', marginTop: 12 }}>
                      <Pressable onPress={() => setAppStatus(a, 'Confirmado')} style={[st.act, { backgroundColor: colors.primary, marginRight: 10 }]}>
                        <Feather name="check" size={15} color="#fff" /><Text style={{ color: '#fff', fontWeight: '700', marginLeft: 6 }}>Aceitar</Text>
                      </Pressable>
                      <Pressable onPress={() => setAppStatus(a, 'Recusado')} style={[st.act, { backgroundColor: colors.soft }]}>
                        <Feather name="x" size={15} color={colors.text} /><Text style={{ fontWeight: '700', marginLeft: 6 }}>Recusar</Text>
                      </Pressable>
                    </View>
                  )}
                </Card>
              ))}
            </>
          )}

          {tab === 'Ganhos' && (
            <>
              <LinearGradient colors={[colors.primary, '#E5546F']} style={st.total}>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13 }}>Ganhos Totais</Text>
                <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', marginVertical: 4 }}>{brl(data.earnings.total)}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 12 }}>{data.earnings.jobs} trabalhos completados</Text>
              </LinearGradient>
              <Card style={{ marginTop: 16 }}>
                <Text style={st.h}>Este Mês</Text>
                <Row a="Total" b={brl(data.earnings.month)} red />
                <Row a="Trabalhos" b={`${data.earnings.monthJobs}`} />
                <Row a="Média por trabalho" b={brl(data.earnings.month / data.earnings.monthJobs)} />
              </Card>
              <Card style={{ marginTop: 16 }}>
                <Text style={st.h}>Transações Recentes</Text>
                {data.earnings.transactions.map((t) => (
                  <View key={t.id} style={[st.between, st.tx]}>
                    <View><Text style={{ fontWeight: '600' }}>{t.name}</Text><Text style={{ color: colors.muted, fontSize: 11 }}>{t.date}</Text></View>
                    <Text style={{ color: colors.primary, fontWeight: '700' }}>{brl(t.value)}</Text>
                  </View>
                ))}
              </Card>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const Stat = ({ icon, label, value, extra, style }) => (
  <Card style={[{ flex: 1, padding: 14 }, style]}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <IconBubble name={icon} size={14} box={28} />
      <Text style={{ color: colors.muted, fontSize: 11, marginLeft: 8 }}>{label}</Text>
    </View>
    <Text style={{ color: colors.primary, fontSize: 18, fontWeight: '700', marginTop: 8 }}>{value}{extra ? <Text style={{ color: colors.muted, fontSize: 11 }}> {extra}</Text> : null}</Text>
  </Card>
);

const Row = ({ a, b, red }) => (
  <View style={[st.between, { marginTop: 12 }]}>
    <Text style={{ color: colors.muted }}>{a}</Text>
    <Text style={{ fontWeight: '700', color: red ? colors.primary : colors.text }}>{b}</Text>
  </View>
);

function Job({ a, status, bare, onChat }) {
  return (
    <View style={bare ? null : st.job}>
      <View style={st.between}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={st.heart}><MaterialCommunityIcons name="heart" size={16} color={colors.primary} /></View>
          <View style={{ marginLeft: 10 }}>
            <Text style={{ fontWeight: '700', fontSize: 15 }}>{a.pet}</Text>
            <Text style={{ color: colors.muted, fontSize: 11 }}>{a.owner}{bare ? `\n${a.species}` : ''}</Text>
          </View>
        </View>
        {status === 'Recusado' ? <Text style={{ color: colors.muted, fontSize: 12 }}>Recusado</Text> : <Badge status={status} />}
      </View>
      <View style={{ marginTop: 10 }}>
        {bare && <Meta icon="calendar" text={a.date} />}
        <Meta icon="clock" text={a.time} />
        <Meta icon="map-pin" text={a.address} />
      </View>
      <View style={[st.between, { marginTop: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }]}>
        <Text style={{ color: colors.muted, fontSize: 12 }}>{a.service}</Text>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>{brl(a.price)}</Text>
      </View>
      <Button title="Conversar com o tutor" icon="message-circle" variant="outline" small onPress={onChat} style={{ marginTop: 10 }} />
    </View>
  );
}

const Meta = ({ icon, text }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 2 }}>
    <Feather name={icon} size={13} color={colors.muted} />
    <Text style={{ color: colors.muted, fontSize: 12, marginLeft: 6 }}>{text}</Text>
  </View>
);

const st = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: '#fff' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.primary },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  count: { backgroundColor: '#FFC9D4', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  job: { backgroundColor: colors.soft, borderLeftWidth: 4, borderLeftColor: colors.primary, borderRadius: radius.md, padding: 12, marginTop: 12 },
  heart: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FFC9D4', alignItems: 'center', justifyContent: 'center' },
  quick: { flex: 1, backgroundColor: colors.soft, borderRadius: radius.md, padding: 14 },
  quickText: { fontWeight: '600', fontSize: 13, marginTop: 10 },
  act: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill, paddingVertical: 11 },
  total: { borderRadius: radius.lg, padding: 18 },
  tx: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F2F2F4' },
});

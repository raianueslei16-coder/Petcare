import React, { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { TopBar, Button, EmptyState } from '../components';
import { colors, radius } from '../theme';
import { QUICK_REPLIES } from '../data/mock';
import { useApp } from '../context/AppContext';
import * as chat from '../services/chat';

const hhmm = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const ROLE = { vet: 'Veterinário', caregiver: 'Cuidador', tutor: 'Tutor' };

/**
 * Chat tutor ↔ profissional (sem mensagens automáticas).
 * Params: { professional: {id,name,type}, conversationId?, asProfessional? }
 *  - asProfessional=true: o usuário logado é o profissional e `professional` é o tutor (peer).
 * As mensagens vêm do provedor definido em src/services/chat/index.js.
 */
export default function ChatScreen({ navigation, route }) {
  const { user } = useApp();
  const { professional: peer, asProfessional = false } = route.params;
  const conversationId = route.params.conversationId || chat.conversationIdFor(user.id, peer.id);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const list = useRef(null);

  useEffect(() => chat.subscribe(conversationId, setMessages), [conversationId]);

  const send = async (value) => {
    const msg = (value ?? text).trim();
    if (!msg) return;
    setText('');
    try {
      await chat.send(conversationId, { senderId: user.id, senderName: user.name, text: msg });
    } catch (e) {
      setText(msg); // devolve o texto se o envio falhar
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar
        onBack={() => navigation.goBack()}
        title={
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={st.avatar}><Feather name="user" size={16} color="#fff" /></View>
            <View style={{ marginLeft: 10 }}>
              <Text style={st.name}>{peer.name}</Text>
              <Text style={st.role}>{ROLE[peer.type] || 'Profissional'}</Text>
            </View>
          </View>
        }
        right={<View style={{ flexDirection: 'row' }}><Feather name="phone" size={18} color="#fff" style={{ marginRight: 18 }} /><Feather name="video" size={18} color="#fff" /></View>}
      />
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={<View style={{ flex: 1, justifyContent: 'center' }}><EmptyState icon="chat-outline" text="Nenhuma mensagem ainda. Envie a primeira!" /></View>}
        renderItem={({ item }) => {
          const me = item.senderId === user.id;
          return (
            <View style={[st.bubble, me ? st.me : st.other]}>
              <Text style={{ color: me ? '#fff' : colors.text, fontSize: 14 }}>{item.text}</Text>
              <Text style={{ color: me ? 'rgba(255,255,255,0.8)' : colors.muted, fontSize: 10, marginTop: 4 }}>{hhmm(item.createdAt)}</Text>
            </View>
          );
        }}
      />
      {!asProfessional && (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}>
            {QUICK_REPLIES.map((q) => (
              <Pressable key={q} onPress={() => send(q)} style={st.chip}><Text style={{ fontSize: 13, fontWeight: '600' }}>{q}</Text></Pressable>
            ))}
          </ScrollView>
          <View style={{ paddingHorizontal: 16 }}>
            <Button title="Agendar e Pagar Serviço" onPress={() => navigation.navigate('Payment', { professional: peer, serviceTitle: peer.type === 'vet' ? 'Consulta Veterinária' : 'Cuidador a domicílio' })} />
          </View>
        </>
      )}
      <View style={st.inputRow}>
        <TextInput value={text} onChangeText={setText} placeholder="Digite sua mensagem..." placeholderTextColor="#A9A3A8" style={st.input} onSubmitEditing={() => send()} returnKeyType="send" />
        <Pressable onPress={() => send()} style={[st.send, !text.trim() && { opacity: 0.55 }]}><Feather name="send" size={18} color="#fff" /></Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  name: { color: '#fff', fontWeight: '700', fontSize: 16 },
  role: { color: 'rgba(255,255,255,0.85)', fontSize: 11 },
  bubble: { maxWidth: '78%', borderRadius: radius.md, padding: 12, marginBottom: 12 },
  me: { alignSelf: 'flex-end', backgroundColor: colors.primary },
  other: { alignSelf: 'flex-start', backgroundColor: '#fff' },
  chip: { backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 12, paddingBottom: 18 },
  input: { flex: 1, height: 44, backgroundColor: colors.soft, borderRadius: radius.pill, paddingHorizontal: 16, fontSize: 14 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
});

/**
 * EXEMPLO — Supabase Realtime (possui plano gratuito; confira os limites atuais no site do Supabase).
 * 1) npm install @supabase/supabase-js
 * 2) Crie a tabela (SQL):
 *    create table messages (
 *      id uuid primary key default gen_random_uuid(),
 *      conversation_id text not null,
 *      sender_id text not null,
 *      sender_name text,
 *      text text not null,
 *      created_at timestamptz default now()
 *    );
 *    alter publication supabase_realtime add table messages;
 * 3) Renomeie para supabase.js e troque o import em src/services/chat/index.js.
 */
import { createClient } from '@supabase/supabase-js';

const supabase = createClient('https://SEU_PROJETO.supabase.co', 'SUA_ANON_KEY');
const fromRow = (r) => ({ id: r.id, senderId: r.sender_id, senderName: r.sender_name, text: r.text, createdAt: new Date(r.created_at).getTime() });

export default {
  subscribe(id, cb) {
    let list = [];
    supabase.from('messages').select('*').eq('conversation_id', id).order('created_at').then(({ data }) => {
      list = (data || []).map(fromRow);
      cb(list);
    });
    const channel = supabase
      .channel(`chat-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        list = [...list, fromRow(payload.new)];
        cb(list);
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  },
  async send(id, { senderId, senderName, text }) {
    await supabase.from('messages').insert({ conversation_id: id, sender_id: senderId, sender_name: senderName, text });
  },
};

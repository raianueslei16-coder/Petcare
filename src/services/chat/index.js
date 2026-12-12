/**
 * CHAT — fachada única usada pelas telas. NÃO há mensagens automáticas.
 *
 * Contrato (qualquer provedor precisa implementar):
 *   subscribe(conversationId, onMessages) -> unsubscribe()
 *       chama onMessages(lista) sempre que a conversa mudar (tempo real)
 *   send(conversationId, { senderId, senderName, text })
 *
 * Mensagem: { id, senderId, senderName, text, createdAt (ms) }
 *
 * Para ativar um provedor gratuito: copie o arquivo de exemplo de
 * src/services/chat/providers/ (firebase.example.js ou supabase.example.js),
 * renomeie para firebase.js / supabase.js, preencha as chaves, instale a lib
 * e troque a linha `import provider` abaixo. Detalhes no README.
 */
import provider from './providers/local';
// import provider from './providers/firebase';
// import provider from './providers/supabase';

export const subscribe = (conversationId, cb) => provider.subscribe(conversationId, cb);
export const send = (conversationId, msg) => provider.send(conversationId, msg);

/** Id da conversa tutor ↔ profissional (o mesmo nos dois lados). */
export const conversationIdFor = (userId, professionalId) => `${userId}_${professionalId}`;

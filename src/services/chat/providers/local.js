// Provedor padrão: guarda as mensagens só na memória do app (sem servidor, sem respostas automáticas).
const store = new Map();     // conversationId -> mensagens[]
const listeners = new Map(); // conversationId -> Set<callback>

const emit = (id) => (listeners.get(id) || new Set()).forEach((cb) => cb([...(store.get(id) || [])]));

export default {
  subscribe(id, cb) {
    if (!listeners.has(id)) listeners.set(id, new Set());
    listeners.get(id).add(cb);
    cb([...(store.get(id) || [])]);
    return () => listeners.get(id).delete(cb);
  },
  async send(id, { senderId, senderName, text }) {
    const msg = { id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`, senderId, senderName, text, createdAt: Date.now() };
    store.set(id, [...(store.get(id) || []), msg]);
    emit(id);
  },
};

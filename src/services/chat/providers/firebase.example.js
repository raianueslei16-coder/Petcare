/**
 * EXEMPLO — Firebase Firestore (possui plano gratuito; confira os limites atuais no site do Firebase).
 * 1) npm install firebase
 * 2) Crie um projeto em console.firebase.google.com, ative o Firestore e copie a config web.
 * 3) Renomeie este arquivo para firebase.js e troque o import em src/services/chat/index.js.
 * Estrutura: conversations/{conversationId}/messages/{messageId}
 */
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'SUA_API_KEY',
  authDomain: 'SEU_PROJETO.firebaseapp.com',
  projectId: 'SEU_PROJETO',
});
const db = getFirestore(app);
const messagesRef = (id) => collection(db, 'conversations', id, 'messages');

export default {
  subscribe(id, cb) {
    return onSnapshot(query(messagesRef(id), orderBy('createdAt', 'asc')), (snap) => {
      cb(snap.docs.map((d) => {
        const data = d.data();
        return { id: d.id, ...data, createdAt: data.createdAt?.toMillis?.() ?? Date.now() };
      }));
    });
  },
  async send(id, { senderId, senderName, text }) {
    await addDoc(messagesRef(id), { senderId, senderName, text, createdAt: serverTimestamp() });
  },
};

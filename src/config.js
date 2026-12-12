// Configuração central. Troque aqui quando o back-end/chat estiverem prontos.

// true  = usa os dados fictícios de src/data/mock.js (não precisa de servidor)
// false = chama a API REST em API_URL (ver docs/DATABASE.md para os endpoints esperados)
export const USE_MOCK = false;
export const API_URL = 'https://petcare-m62c.onrender.com';

// Provedor de chat: 'local' (só em memória, sem mensagens automáticas)
// ou o provedor que você ativar em src/services/chat/index.js ('firebase' | 'supabase').
export const CHAT_PROVIDER = 'local';
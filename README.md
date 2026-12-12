# 🐾 PetCare — Front-end (React Native + Expo)

App mobile que conecta **tutores de pets** a **cuidadores, veterinários, passeadores e transporte pet**.
Este repositório contém **todo o front-end**, funcionando com dados simulados (mock), pronto para receber o back-end.

## Como rodar
```bash
npm install
npx expo install --fix      # alinha todas as libs com a SDK 58 (necessário para o Expo Go atual)
npx expo start              # escaneie o QR code com o app Expo Go
```
> Requer Node 18+ e o app **Expo Go** no celular (ou emulador Android/iOS).
> Para testar o cadastro de profissional etc., crie uma conta na tela inicial (o "banco" é em memória e zera ao recarregar).

## Telas (seguem o protótipo do Figma)
| Fluxo | Arquivo |
|---|---|
| Login / Cadastro | `src/screens/AuthScreen.js` |
| Início (busca, banner, serviços) | `src/screens/HomeScreen.js` |
| Agendamentos | `src/screens/AppointmentsScreen.js` |
| Perfil + Meus Pets | `src/screens/ProfileScreen.js` |
| Cadastrar Pet (2 etapas) | `src/screens/PetFormScreen.js` |
| Lista de profissionais | `src/screens/CaregiversScreen.js` |
| Chat | `src/screens/ChatScreen.js` |
| Pagamento (cartão/PIX) + confirmação | `PaymentScreen.js`, `PaymentSuccessScreen.js` |
| Cadastro e painel do profissional | `ProfessionalRegisterScreen.js`, `ProfessionalDashboardScreen.js` |

## Estrutura
```
App.js                 entrada
src/theme.js           cores, raios, sombras (identidade visual)
src/components/        Button, Input, Card, TopBar, Badge...
src/navigation/        stack + abas
src/context/           estado global (usuário, pets, agendamentos)
src/services/api.js    ⭐ ÚNICO ponto de contato com o back-end
src/data/mock.js       dados fictícios (remover ao integrar)
```

## Escopo atual
Apenas **cuidadores** (`caregiver`) e **veterinários** (`vet`). Passeadores e transporte foram removidos
(para voltar, reinclua o item em `SERVICES` e os profissionais em `PROFESSIONALS`, em `src/data/mock.js`).

## 🔌 Banco de dados
Tudo passa por `src/services/api.js`. Em `src/config.js`, `USE_MOCK = true` usa dados fictícios;
com `false` ele chama a API em `API_URL`. Modelo de tabelas e endpoints: **`docs/DATABASE.md`**.

## 💬 Chat (sem mensagens automáticas)
As telas só falam com `src/services/chat/index.js` (`subscribe` e `send`). O provedor padrão é local (memória).
Para um chat real em tempo real com plano gratuito, use um destes exemplos prontos em `src/services/chat/providers/`:
- `firebase.example.js` (Firebase Firestore)
- `supabase.example.js` (Supabase Realtime)

Passos: instale a lib, renomeie o exemplo (tire `.example`), preencha as chaves e troque o `import provider` em `src/services/chat/index.js`.
Confira os limites do plano gratuito no site de cada serviço.

## Conversas e agendamentos
- **Tutor:** em *Agendamentos*, cada card tem o botão **Conversar com o profissional**.
- **Profissional (painel):** em *Dashboard* e *Agendamentos*, cada card tem **Conversar com o tutor**; aceitar/recusar chama `updateAppointmentStatus`.
- O `conversationId` precisa ser igual nos dois lados (ver `docs/DATABASE.md`).

## Pendências sugeridas
JWT + `expo-secure-store`, pagamento real (PIX/cartão), notificações push, localização, foto do pet e persistência dos pets.

## Regra de negócio refletida na UI
Valor do serviço dividido **70% profissional / 30% plataforma** (tela de pagamento).

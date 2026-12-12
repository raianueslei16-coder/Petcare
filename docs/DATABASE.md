# Banco de dados e API (cuidadores e veterinários)

O app só atende dois tipos de profissional: `caregiver` (cuidador) e `vet` (veterinário).
Para ligar ao banco: 1) suba a API, 2) em `src/config.js` coloque `USE_MOCK = false` e `API_URL`,
3) a API deve responder os endpoints abaixo (formatos em JSON). Nada mais precisa mudar nas telas.

## Modelo sugerido (SQL)
```sql
create table users (
  id uuid primary key, name text not null, email text unique not null,
  phone text, password_hash text not null, is_professional boolean default false
);
create table professionals (
  id uuid primary key references users(id),
  type text not null check (type in ('caregiver','vet')),
  address text, years int, specialty text, price numeric(10,2), rating numeric(2,1) default 0
);
create table pets (
  id uuid primary key, owner_id uuid references users(id), species text, name text not null,
  color text, gender text, breed text, age int, weight numeric(5,2),
  neutered boolean, vaccinated boolean, notes text
);
create table appointments (
  id uuid primary key, user_id uuid references users(id),
  professional_id uuid references professionals(id),
  title text, date date, time text, place text,
  status text check (status in ('Agendado','Pendente','Confirmado','Recusado')) default 'Agendado',
  price numeric(10,2), conversation_id text
);
create table payments (
  id uuid primary key, appointment_id uuid references appointments(id),
  method text, amount numeric(10,2), status text   -- 70% profissional / 30% plataforma
);
-- Se usar Supabase para o chat, crie também a tabela `messages` (ver chat/providers/supabase.example.js).
```

## Endpoints esperados (`src/services/api.js`)
| Função | Requisição | Resposta |
|---|---|---|
| `login` | `POST /auth/login` `{email,password}` | `{ user, token }` |
| `register` | `POST /auth/register` `{name,email,phone,password}` | `{ user, token }` |
| `registerProfessional` | `POST /professionals` `{userId,type,address,years,specialty}` | profissional criado |
| `getProfessionals` | `GET /professionals?type=caregiver\|vet` | `[{id,type,name,specialty,rating,years,price}]` |
| `getAppointments` | `GET /appointments?userId=` | `[{id,title,professional:{id,name,type},date,time,place,status,conversationId}]` |
| `createAppointment` | `POST /appointments` | agendamento criado (com `id`) |
| `getProfessionalDashboard` | `GET /professionals/:id/dashboard` | `{ appointments:[{id,pet,species,ownerId,owner,date,time,address,service,price,status,conversationId}], earnings:{total,jobs,month,monthJobs,rating,reviews,transactions:[{id,name,date,value}]} }` |
| `updateAppointmentStatus` | `PATCH /appointments/:id` `{status}` | agendamento atualizado |
| `sendPayment` | `POST /payments` | `{id,status}` |

Envie o token em `Authorization: Bearer <token>` (já tratado em `src/services/http.js`).
Pets ainda ficam só no estado local (`AppContext`): crie `GET/POST /pets` e ligue em `addPet`.

## Conversa do chat
O `conversationId` identifica a conversa tutor ↔ profissional e deve ser **o mesmo nos dois lados**.
Hoje é `"<idDoTutor>_<idDoProfissional>"` (função `conversationIdFor`). Guarde-o no agendamento
(`appointments.conversation_id`) para o painel do profissional abrir exatamente a mesma conversa.

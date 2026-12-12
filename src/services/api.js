/**
 * CAMADA DE SERVIÇOS — único ponto de contato com o back-end.
 *
 * Com USE_MOCK = true (src/config.js) tudo roda em memória.
 * Com USE_MOCK = false cada função chama a API REST (ver docs/DATABASE.md).
 * Escopo atual: CUIDADORES (type 'caregiver') e VETERINÁRIOS (type 'vet').
 */
import { USE_MOCK } from '../config';
import { http, setAuthToken } from './http';
import { PROFESSIONALS, PRO_APPOINTMENTS, PRO_EARNINGS, INITIAL_APPOINTMENTS } from '../data/mock';

const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
const db = { users: [], appointments: [...INITIAL_APPOINTMENTS], proAppointments: PRO_APPOINTMENTS.map((a) => ({ ...a })) };
const strip = ({ password, ...u }) => u;

/* ---------- Autenticação ---------- */
export async function login({ email, password }) {
  if (!USE_MOCK) {
    const { user, token } = await http('/auth/login', { method: 'POST', body: { email, password } });
    setAuthToken(token);
    return user;
  }
  await wait();
  const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u) throw new Error('Usuário não encontrado. Por favor, cadastre-se primeiro.');
  if (u.password !== password) throw new Error('Senha incorreta.');
  return strip(u);
}

export async function register({ name, email, phone, password }) {
  if (!USE_MOCK) {
    const { user, token } = await http('/auth/register', { method: 'POST', body: { name, email, phone, password } });
    setAuthToken(token);
    return user;
  }
  await wait();
  if (db.users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) throw new Error('Este e-mail já está cadastrado.');
  const u = { id: `u${Date.now()}`, name: name.trim(), email: email.trim(), phone, password, isProfessional: false };
  db.users.push(u);
  return strip(u);
}

/* ---------- Profissionais (cuidadores e veterinários) ---------- */
export async function registerProfessional(userId, data) {
  // data: { type: 'caregiver' | 'vet', address, years, specialty }
  if (!USE_MOCK) return http('/professionals', { method: 'POST', body: { userId, ...data } });
  await wait();
  const u = db.users.find((x) => x.id === userId);
  if (u) u.isProfessional = true;
  return { id: userId, ...data };
}

export async function getProfessionals(type) {
  if (!USE_MOCK) return http(`/professionals?type=${type}`);
  await wait(300);
  return PROFESSIONALS.filter((p) => p.type === type);
}

/* ---------- Agendamentos (lado do tutor) ---------- */
export async function getAppointments(userId) {
  if (!USE_MOCK) return http(`/appointments?userId=${userId}`);
  await wait(200);
  return [...db.appointments];
}

export async function createAppointment(data) {
  // data: { userId, title, professional:{id,name,type}, date, time, place, conversationId }
  if (!USE_MOCK) return http('/appointments', { method: 'POST', body: data });
  await wait(200);
  const created = { id: `ap${Date.now()}`, status: 'Agendado', ...data };
  db.appointments.unshift(created);
  return created;
}

/* ---------- Painel do profissional ---------- */
export async function getProfessionalDashboard(professionalId) {
  if (!USE_MOCK) return http(`/professionals/${professionalId}/dashboard`);
  await wait(300);
  return { appointments: db.proAppointments, earnings: PRO_EARNINGS };
}

export async function updateAppointmentStatus(id, status) {
  // status: 'Confirmado' | 'Recusado'
  if (!USE_MOCK) return http(`/appointments/${id}`, { method: 'PATCH', body: { status } });
  await wait(150);
  const a = db.proAppointments.find((x) => x.id === id);
  if (a) a.status = status;
  return a;
}

/* ---------- Pagamento ---------- */
export async function sendPayment({ method, amount, appointmentId }) {
  if (!USE_MOCK) return http('/payments', { method: 'POST', body: { method, amount, appointmentId } });
  await wait(900);
  return { id: `pay${Date.now()}`, method, amount, status: 'approved' };
}

// Dados fictícios usados enquanto o back-end não existe.
// Quando a API estiver pronta, remova o uso destes arquivos em services/api.js.

export const BANNERS = [1, 2, 3, 4, 5].map((n) => ({
  id: String(n),
  uri: `https://placedog.net/800/500?id=${n + 10}`,
}));

export const SERVICES = [
  { id: 'caregiver', icon: 'home-outline', title: 'Cuidadores a Domicílio', subtitle: 'Profissionais experientes', description: 'Cuidadores qualificados para seu pet no conforto da sua casa.', cta: 'Buscar Cuidador' },
  { id: 'vet', icon: 'stethoscope', title: 'Consultas Veterinárias', subtitle: 'Atendimento especializado', description: 'Agende em clínicas parceiras ou atendimento em casa.', cta: 'Agendar Consulta' },
];

export const PROFESSIONALS = [
  { id: 'p1', type: 'caregiver', name: 'Maria Silva', specialty: 'Cães e Gatos', rating: 4.9, years: 5, price: 100 },
  { id: 'p2', type: 'caregiver', name: 'João Santos', specialty: 'Cães de Porte Grande', rating: 4.8, years: 3, price: 120 },
  { id: 'p3', type: 'caregiver', name: 'Ana Costa', specialty: 'Pets Idosos', rating: 5.0, years: 7, price: 150 },
  { id: 'p4', type: 'vet', name: 'Dr. Carlos Mendes', specialty: 'Clínico geral', rating: 4.9, years: 10, price: 180 },
  { id: 'p5', type: 'vet', name: 'Dra. Paula Rocha', specialty: 'Dermatologia', rating: 4.7, years: 8, price: 220 },
];

export const SPECIES = [
  { id: 'dog', label: 'Cachorro', icon: 'dog' },
  { id: 'cat', label: 'Gato', icon: 'cat' },
  { id: 'bird', label: 'Pássaro', icon: 'bird' },
  { id: 'rabbit', label: 'Coelho', icon: 'rabbit' },
  { id: 'other', label: 'Outro', icon: 'paw' },
];

export const BREEDS = {
  dog: ['Labrador', 'Golden Retriever', 'Bulldog', 'Poodle', 'Shih Tzu', 'Pinscher', 'SRD (vira-lata)'],
  cat: ['Siamês', 'Persa', 'Maine Coon', 'Angorá', 'SRD (vira-lata)'],
  bird: ['Calopsita', 'Periquito', 'Canário', 'Papagaio'],
  rabbit: ['Mini Lion', 'Anão', 'Angorá', 'Rex'],
  other: ['Não informado'],
};

export const PET_COLORS = ['#D62246', '#F0A060', '#E8C65A', '#2FA88A', '#3F78A8', '#6B6475', '#8A4B1E', '#2B2B2B', '#C8C8CC', '#FFFFFF'];

export const QUICK_REPLIES = ['Agendar amanhã', 'Qual o valor?', 'Disponibilidade hoje?'];

export const PRO_APPOINTMENTS = [
  { id: 'a1', pet: 'Rex', species: 'Cachorro', ownerId: 'o1', owner: 'João Silva', date: '10 Abr 2026', time: '09:00', address: 'R. das Flores, 123', service: 'Cuidados Diários', price: 150, status: 'Confirmado' },
  { id: 'a2', pet: 'Mimi', species: 'Gato', ownerId: 'o2', owner: 'Maria Santos', date: '10 Abr 2026', time: '14:00', address: 'Av. Central, 456', service: 'Passeio', price: 80, status: 'Pendente' },
  { id: 'a3', pet: 'Bella', species: 'Cachorro', ownerId: 'o3', owner: 'Carlos Oliveira', date: '11 Abr 2026', time: '08:00', address: 'R. do Parque, 789', service: 'Hospedagem', price: 200, status: 'Confirmado' },
];

export const PRO_EARNINGS = {
  total: 3450, jobs: 47, month: 1200, monthJobs: 2, rating: 4.9, reviews: 38,
  transactions: [
    { id: 't1', name: 'João Silva', date: '10 Abr 2026', value: 150 },
    { id: 't2', name: 'Maria Santos', date: '10 Abr 2026', value: 80 },
    { id: 't3', name: 'Carlos Oliveira', date: '11 Abr 2026', value: 200 },
  ],
};

export const INITIAL_APPOINTMENTS = [
  { id: 'u1', title: 'Consulta Veterinária', professional: { id: 'p4', name: 'Dr. Carlos Mendes', type: 'vet' }, date: '24 Mar 2026', time: '14:30', place: 'A domicílio', status: 'Confirmado' },
  { id: 'u2', title: 'Cuidador a domicílio', professional: { id: 'p1', name: 'Maria Silva', type: 'caregiver' }, date: '25 Mar 2026', time: '09:00', place: null, status: 'Agendado' },
];

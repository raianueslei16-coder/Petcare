require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  console.error('Defina JWT_SECRET no arquivo .env');
  process.exit(1);
}

// ---------- utilidades ----------
const h = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  });

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  isProfessional: !!u.is_professional,
});

const signToken = (u) => jwt.sign({ id: u.id }, SECRET, { expiresIn: '7d' });

// aceita "15/12/2026" ou "2026-12-15"
function toIsoDate(d) {
  if (!d) return null;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : d;
}

const STATUS = ['Agendado', 'Pendente', 'Confirmado', 'Recusado'];

const APPT_SELECT = `
  SELECT a.id, a.title, a.user_id AS "userId",
         a.professional_id AS "profId", pu.name AS "profName", pr.type AS "profType",
         TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS "date",
         TO_CHAR(a.appointment_time, 'HH24:MI') AS "time",
         a.place, a.status, a.price, a.conversation_id AS "conversationId"
    FROM appointments a
    JOIN professionals pr ON pr.id = a.professional_id
    JOIN users pu ON pu.id = pr.id`;

const apptShape = (r) => ({
  id: r.id,
  title: r.title,
  professional: { id: r.profId, name: r.profName, type: r.profType },
  date: r.date,
  time: r.time,
  place: r.place,
  status: r.status,
  price: r.price,
  conversationId: r.conversationId,
});

async function getAppointment(id) {
  const { rows } = await pool.query(`${APPT_SELECT} WHERE a.id = $1`, [id]);
  return rows[0];
}

// ---------- autenticação ----------
app.post('/auth/register', h(async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios' });
  }
  const id = randomUUID();
  const hash = await bcrypt.hash(password, 10);
  try {
    await pool.query(
      'INSERT INTO users (id, name, email, phone, password_hash) VALUES ($1, $2, $3, $4, $5)',
      [id, name, email.toLowerCase(), phone || null, hash]
    );
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'E-mail já cadastrado' });
    }
    throw err;
  }
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  res.status(201).json({ user: publicUser(rows[0]), token: signToken(rows[0]) });
}));

app.post('/auth/login', h(async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [
    String(email || '').toLowerCase(),
  ]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || '', u.password_hash))) {
    return res.status(401).json({ error: 'E-mail ou senha incorretos' });
  }
  res.json({ user: publicUser(u), token: signToken(u) });
}));

// tudo abaixo exige token (Authorization: Bearer <token>)
app.use((req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Token ausente' });
  try {
    req.auth = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido ou expirado' });
  }
});

// ---------- profissionais ----------
app.post('/professionals', h(async (req, res) => {
  const { type, address, years, specialty, price } = req.body;
  const id = req.auth.id; // sempre o usuário logado
  if (!['caregiver', 'vet'].includes(type)) {
    return res.status(400).json({ error: "type deve ser 'caregiver' ou 'vet'" });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO professionals (id, type, address, years, specialty, price)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, type, address || null, years || null, specialty || null, price || null]
    );
    await client.query('UPDATE users SET is_professional = 1 WHERE id = $1', [id]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Este usuário já é profissional' });
    }
    throw err;
  } finally {
    client.release();
  }
  const { rows } = await pool.query(
    `SELECT p.id, p.type, u.name, p.specialty, p.rating, p.years, p.price, p.address
       FROM professionals p JOIN users u ON u.id = p.id WHERE p.id = $1`,
    [id]
  );
  res.status(201).json(rows[0]);
}));

app.get('/professionals', h(async (req, res) => {
  const { type } = req.query;
  const params = [];
  let where = '';
  if (type) {
    where = 'WHERE p.type = $1';
    params.push(type);
  }
  const { rows } = await pool.query(
    `SELECT p.id, p.type, u.name, p.specialty, p.rating, p.years, p.price
       FROM professionals p JOIN users u ON u.id = p.id ${where}
      ORDER BY p.rating DESC`,
    params
  );
  res.json(rows);
}));

app.get('/professionals/:id/dashboard', h(async (req, res) => {
  const { id } = req.params;
  if (id !== req.auth.id) return res.status(403).json({ error: 'Acesso negado' });

  const { rows: appointments } = await pool.query(
    `SELECT a.id, pet.name AS pet, pet.species, a.user_id AS "ownerId", u.name AS owner,
            TO_CHAR(a.appointment_date, 'YYYY-MM-DD') AS "date",
            TO_CHAR(a.appointment_time, 'HH24:MI') AS "time",
            a.place AS address, a.title AS service, a.price, a.status,
            a.conversation_id AS "conversationId"
       FROM appointments a
       JOIN users u ON u.id = a.user_id
       LEFT JOIN pets pet ON pet.id = a.pet_id
      WHERE a.professional_id = $1
      ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    [id]
  );

  const { rows: [sums] } = await pool.query(
    `SELECT COALESCE(SUM(pay.professional_amount), 0) AS total,
            COUNT(pay.id) AS jobs,
            COALESCE(SUM(CASE WHEN DATE_TRUNC('month', pay.created_at) = DATE_TRUNC('month', CURRENT_DATE)
                              THEN pay.professional_amount END), 0) AS "month",
            COALESCE(SUM(CASE WHEN DATE_TRUNC('month', pay.created_at) = DATE_TRUNC('month', CURRENT_DATE)
                              THEN 1 END), 0) AS "monthJobs"
       FROM payments pay JOIN appointments a ON a.id = pay.appointment_id
      WHERE a.professional_id = $1 AND pay.status = 'pago'`,
    [id]
  );

  const { rows: [rev] } = await pool.query(
    `SELECT COUNT(*) AS reviews, COALESCE(ROUND(AVG(stars), 1), 0) AS rating
       FROM reviews WHERE professional_id = $1`,
    [id]
  );

  const { rows: transactions } = await pool.query(
    `SELECT pay.id, u.name, TO_CHAR(pay.created_at, 'YYYY-MM-DD') AS "date",
            pay.professional_amount AS value
       FROM payments pay
       JOIN appointments a ON a.id = pay.appointment_id
       JOIN users u ON u.id = a.user_id
      WHERE a.professional_id = $1 AND pay.status = 'pago'
      ORDER BY pay.created_at DESC LIMIT 20`,
    [id]
  );

  res.json({
    appointments,
    earnings: {
      total: Number(sums.total),
      jobs: Number(sums.jobs),
      month: Number(sums.month),
      monthJobs: Number(sums.monthJobs),
      rating: Number(rev.rating),
      reviews: Number(rev.reviews),
      transactions,
    },
  });
}));

// ---------- agendamentos ----------
app.get('/appointments', h(async (req, res) => {
  const userId = req.query.userId || req.auth.id;
  if (userId !== req.auth.id) return res.status(403).json({ error: 'Acesso negado' });
  const { rows } = await pool.query(
    `${APPT_SELECT} WHERE a.user_id = $1
      ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
    [userId]
  );
  res.json(rows.map(apptShape));
}));

app.post('/appointments', h(async (req, res) => {
  const { professionalId, petId, title, date, time, place, price } = req.body;
  if (!professionalId) return res.status(400).json({ error: 'professionalId é obrigatório' });
  const userId = req.auth.id;
  const id = randomUUID();
  try {
    await pool.query(
      `INSERT INTO appointments
         (id, user_id, professional_id, pet_id, title, appointment_date,
          appointment_time, place, price, conversation_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        id,
        userId,
        professionalId,
        petId || null,
        title || null,
        toIsoDate(date),
        time || null,
        place || null,
        price || null,
        `${userId}_${professionalId}`,
      ]
    );
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Profissional ou pet não encontrado' });
    }
    throw err;
  }
  res.status(201).json(apptShape(await getAppointment(id)));
}));

app.patch('/appointments/:id', h(async (req, res) => {
  const { status } = req.body;
  if (!STATUS.includes(status)) {
    return res.status(400).json({ error: `status deve ser: ${STATUS.join(', ')}` });
  }
  const appt = await getAppointment(req.params.id);
  if (!appt) return res.status(404).json({ error: 'Agendamento não encontrado' });
  if (![appt.userId, appt.profId].includes(req.auth.id)) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  await pool.query('UPDATE appointments SET status = $1 WHERE id = $2', [status, appt.id]);
  res.json(apptShape(await getAppointment(appt.id)));
}));

// ---------- pagamentos ----------
app.post('/payments', h(async (req, res) => {
  const { appointmentId, method, amount } = req.body;
  const appt = await getAppointment(appointmentId);
  if (!appt) return res.status(404).json({ error: 'Agendamento não encontrado' });
  if (appt.userId !== req.auth.id) return res.status(403).json({ error: 'Acesso negado' });
  const value = amount ?? appt.price;
  if (!value) return res.status(400).json({ error: 'Valor do pagamento ausente' });
  const id = randomUUID();
  // Pagamento simulado: marca como pago na hora. Troque por um gateway real depois.
  await pool.query(
    'INSERT INTO payments (id, appointment_id, method, amount, status) VALUES ($1, $2, $3, $4, $5)',
    [id, appointmentId, method || null, value, 'pago']
  );
  res.status(201).json({ id, status: 'pago' });
}));

// ---------- pets (ligar em addPet no AppContext) ----------
app.get('/pets', h(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM pets WHERE owner_id = $1', [req.auth.id]);
  res.json(rows);
}));

app.post('/pets', h(async (req, res) => {
  const p = req.body;
  if (!p.name) return res.status(400).json({ error: 'Nome do pet é obrigatório' });
  const id = randomUUID();
  await pool.query(
    `INSERT INTO pets (id, owner_id, species, name, color, gender, breed, age,
                       weight, neutered, vaccinated, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [
      id,
      req.auth.id,
      p.species || null,
      p.name,
      p.color || null,
      p.gender || null,
      p.breed || null,
      p.age ?? null,
      p.weight ?? null,
      p.neutered ? 1 : 0,
      p.vaccinated ? 1 : 0,
      p.notes || null,
    ]
  );
  const { rows } = await pool.query('SELECT * FROM pets WHERE id = $1', [id]);
  res.status(201).json(rows[0]);
}));

// ---------- iniciar ----------
const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, '0.0.0.0', () => console.log(`API PetCare rodando na porta ${PORT}`));
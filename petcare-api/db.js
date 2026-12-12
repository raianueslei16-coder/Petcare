require('dotenv').config();
const { Pool, types } = require('pg');

// Faz colunas DECIMAL/NUMERIC voltarem como número (não string)
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
});

module.exports = pool;
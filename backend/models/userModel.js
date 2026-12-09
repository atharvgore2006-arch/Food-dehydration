const { query } = require('../config/db');

const PUBLIC_USER_COLS =
  'id, name, company_name, email, phone, billing_address, role, created_at, updated_at';

const findByEmail = async (email) => {
  const res = await query('SELECT * FROM users WHERE email = $1', [email]);
  return res.rows[0] || null;
};

const findById = async (id) => {
  const res = await query(`SELECT ${PUBLIC_USER_COLS} FROM users WHERE id = $1`, [id]);
  return res.rows[0] || null;
};

const findByIdWithPassword = async (id) => {
  const res = await query('SELECT * FROM users WHERE id = $1', [id]);
  return res.rows[0] || null;
};

const createUser = async ({ name, companyName, email, phone, passwordHash, billingAddress = null }) => {
  const res = await query(
    `INSERT INTO users (name, company_name, email, phone, password_hash, billing_address)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PUBLIC_USER_COLS}`,
    [name, companyName, email, phone, passwordHash, billingAddress]
  );
  return res.rows[0];
};

const updateProfile = async (id, { name, company_name, phone, billing_address }) => {
  const res = await query(
    `UPDATE users
     SET name = COALESCE($1, name),
         company_name = COALESCE($2, company_name),
         phone = COALESCE($3, phone),
         billing_address = COALESCE($4, billing_address)
     WHERE id = $5
     RETURNING ${PUBLIC_USER_COLS}`,
    [name ?? null, company_name ?? null, phone ?? null, billing_address ?? null, id]
  );
  return res.rows[0] || null;
};

const updatePassword = async (id, passwordHash) => {
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, id]);
};

const saveResetToken = async (id, tokenHash, expiresAt) => {
  await query(
    'UPDATE users SET reset_token = $1, reset_token_expires_at = $2 WHERE id = $3',
    [tokenHash, expiresAt, id]
  );
};

const findByResetToken = async (tokenHash) => {
  const res = await query(
    'SELECT * FROM users WHERE reset_token = $1 AND reset_token_expires_at > NOW()',
    [tokenHash]
  );
  return res.rows[0] || null;
};

const clearResetToken = async (id) => {
  await query(
    'UPDATE users SET reset_token = NULL, reset_token_expires_at = NULL WHERE id = $1',
    [id]
  );
};

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  createUser,
  updateProfile,
  updatePassword,
  saveResetToken,
  findByResetToken,
  clearResetToken,
};

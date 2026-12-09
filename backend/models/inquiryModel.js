const { query } = require('../config/db');

const createInquiry = async ({ userId = null, name, phone, productName, quantity, message = null }) => {
  const res = await query(
    `INSERT INTO inquiries (user_id, name, phone, product_name, quantity, message)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, name, phone, productName, quantity, message]
  );
  return res.rows[0];
};

const findInquiriesByUserId = async (userId) => {
  const res = await query(
    'SELECT * FROM inquiries WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return res.rows;
};

const createSupportMessage = async ({ userId, subject, message }) => {
  const res = await query(
    `INSERT INTO support_messages (user_id, subject, message)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, subject, message]
  );
  return res.rows[0];
};

const findSupportByUserId = async (userId) => {
  const res = await query(
    'SELECT * FROM support_messages WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return res.rows;
};

module.exports = {
  createInquiry,
  findInquiriesByUserId,
  createSupportMessage,
  findSupportByUserId,
};

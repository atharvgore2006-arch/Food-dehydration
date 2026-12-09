const { query } = require('../config/db');

const findOrdersByUserId = async (userId) => {
  const res = await query(
    `SELECT o.*,
       COALESCE(
         json_agg(
           json_build_object(
             'id', oi.id,
             'product_id', oi.product_id,
             'product_name', oi.product_name,
             'quantity_label', oi.quantity_label,
             'quantity_units', oi.quantity_units,
             'unit_price', oi.unit_price,
             'subtotal', oi.subtotal
           )
         ) FILTER (WHERE oi.id IS NOT NULL),
         '[]'::json
       ) AS items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [userId]
  );
  return res.rows;
};

const findOrderByIdForUser = async (orderId, userId) => {
  const res = await query(
    `SELECT o.*,
       COALESCE(
         json_agg(
           json_build_object(
             'id', oi.id,
             'product_id', oi.product_id,
             'product_name', oi.product_name,
             'quantity_label', oi.quantity_label,
             'quantity_units', oi.quantity_units,
             'unit_price', oi.unit_price,
             'subtotal', oi.subtotal
           )
         ) FILTER (WHERE oi.id IS NOT NULL),
         '[]'::json
       ) AS items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.id = $1 AND o.user_id = $2
     GROUP BY o.id`,
    [orderId, userId]
  );
  return res.rows[0] || null;
};

const findDocumentsByUserId = async (userId) => {
  const res = await query(
    `SELECT id, order_id, title, file_name, doc_type, issued_date, created_at
     FROM documents
     WHERE user_id = $1
     ORDER BY issued_date DESC, id DESC`,
    [userId]
  );
  return res.rows;
};

const findDocumentByIdForUser = async (docId, userId) => {
  const res = await query(
    'SELECT * FROM documents WHERE id = $1 AND user_id = $2',
    [docId, userId]
  );
  return res.rows[0] || null;
};

module.exports = {
  findOrdersByUserId,
  findOrderByIdForUser,
  findDocumentsByUserId,
  findDocumentByIdForUser,
};

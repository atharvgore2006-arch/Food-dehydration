const { query } = require('../config/db');

const findAllProducts = async ({ page = 1, limit = 12, category, available, q }) => {
  const offset = (page - 1) * limit;
  const conditions = [];
  const params = [];

  if (category) {
    params.push(category);
    conditions.push(`(c.slug = $${params.length} OR c.id::text = $${params.length})`);
  }

  if (available !== undefined) {
    params.push(available === 'true' || available === true);
    conditions.push(`p.is_available = $${params.length}`);
  }

  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR p.uses ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::int AS total
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     ${whereClause}`,
    params
  );

  const listParams = [...params, limit, offset];
  const res = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     ${whereClause}
     ORDER BY p.id ASC
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  return {
    products: res.rows,
    total: countRes.rows[0].total,
    page,
    limit,
    totalPages: Math.ceil(countRes.rows[0].total / limit) || 1,
  };
};

const findProductById = async (id) => {
  const res = await query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = $1`,
    [id]
  );
  return res.rows[0] || null;
};

const findAllCategories = async () => {
  const res = await query(
    `SELECT c.*, COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.id ASC`
  );
  return res.rows;
};

const findCategoryById = async (id) => {
  const res = await query('SELECT * FROM categories WHERE id = $1', [id]);
  return res.rows[0] || null;
};

module.exports = {
  findAllProducts,
  findProductById,
  findAllCategories,
  findCategoryById,
};

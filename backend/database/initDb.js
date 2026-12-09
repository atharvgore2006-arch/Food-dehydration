const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const dbName = process.env.DB_NAME || 'vijay-dehydration';
const baseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
};

async function ensureDatabaseExists() {
  const adminClient = new Client({ ...baseConfig, database: 'postgres' });
  await adminClient.connect();
  try {
    const res = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
    if (res.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${dbName.replace(/"/g, '')}"`);
      console.log(`Created database "${dbName}".`);
    } else {
      console.log(`Database "${dbName}" already exists.`);
    }
  } finally {
    await adminClient.end();
  }
}

async function applySchemaAndSeed() {
  const client = new Client({ ...baseConfig, database: dbName });
  await client.connect();
  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schemaSql);
    console.log('Schema applied successfully.');

    // Seed initial categories & products from the existing frontend catalog if empty
    const catCount = await client.query('SELECT COUNT(*)::int AS count FROM categories');
    if (catCount.rows[0].count === 0) {
      await client.query(`
        INSERT INTO categories (name, slug, description) VALUES
        ('Dehydrated Powders', 'dehydrated-powders', 'Finely ground dehydrated vegetable and herbal powders'),
        ('Dehydrated Flakes', 'dehydrated-flakes', 'Crisp dehydrated flakes for bulk food production')
      `);
    }

    const prodCount = await client.query('SELECT COUNT(*)::int AS count FROM products');
    if (prodCount.rows[0].count === 0) {
      const cats = await client.query('SELECT id, slug FROM categories');
      const powderCat = cats.rows.find((c) => c.slug === 'dehydrated-powders')?.id || null;
      const flakesCat = cats.rows.find((c) => c.slug === 'dehydrated-flakes')?.id || null;

      await client.query(
        `INSERT INTO products (category_id, name, description, price, image_url, weight, stock_quantity, features, uses, is_available)
         VALUES
         ($1, 'Premium Onion Powder', 'Finely ground, aromatic onion powder made from high-quality white and red onions. Free from clumps and additives.', 180.00, 'Onion.jpg', '25 kg Bulk Bag', 5000, $3::jsonb, 'Ideal for soups, sauces, stews, marinades, and spice blends.', true),
         ($1, 'Dehydrated Garlic Powder', 'Pungent and flavorful garlic powder that dissolves smoothly. Perfect for instant seasoning and commercial food production.', 240.00, 'ginger.jpg', '25 kg Bulk Bag', 4000, $4::jsonb, 'Used in garlic bread, meat rubs, savory snacks, and ready-to-eat meals.', true),
         ($1, 'Organic Ginger Powder', 'Zesty, warm, and spicy ginger powder retaining the essential oils and health benefits of fresh root ginger.', 320.00, 'https://5.imimg.com/data5/SELLER/Default/2025/7/531743351/NL/AL/PQ/244784433/dehydrated-ginger-powder.jpg', '25 kg Bulk Bag', 2500, $5::jsonb, 'Baking, curries, herbal teas, health supplements, and confectioneries.', true),
         ($2, 'Onion & Garlic Flakes (Bulk)', 'Crisp dehydrated flakes perfect for reconstitution. Available in various sizes including minced, chopped, and standard flakes.', 210.00, 'Onion.jpg', '25 kg Bulk Bag', 6000, $6::jsonb, 'Instant soups, canned foods, salad dressings, and restaurant bulk use.', true),
         ($1, 'Moringa Powder', 'A fine green powder made by drying and grinding the leaves of the Moringa oleifera tree. Earthy, spinach-like flavor and nutrient-dense dietary supplement.', 450.00, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbDA-lLvY8abF1o0I5-ZLovZ_ajRTnsG6rP4YzApHafw&s=10', '20 kg Bulk Bag', 1500, $7::jsonb, 'Moringa powder is primarily used as a nutritional supplement, food ingredient, herbal tea, skincare product, hair-care product, and animal feed.', true)`,
        [
          powderCat,
          flakesCat,
          JSON.stringify(['100% Pure & Natural', 'Rich Aroma', 'High Purity Grade']),
          JSON.stringify(['Intense Flavor', 'Long Shelf Life', 'A-Grade Export Quality']),
          JSON.stringify(['High Essential Oil Content', 'Hygienically Packed', 'No Artificial Colors']),
          JSON.stringify(['Quick Rehydration', 'Textured Crunch', 'Custom Moisture Levels']),
          JSON.stringify(['Rich in nutrients: Contains vitamins A, C and E.', 'Supports immunity: Normal immune function.', 'Supports digestion: Contains dietary fibre.']),
        ]
      );
      console.log('Seeded initial products from frontend catalog.');
    }
  } finally {
    await client.end();
  }
}

(async () => {
  try {
    await ensureDatabaseExists();
    await applySchemaAndSeed();
    process.exit(0);
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  }
})();

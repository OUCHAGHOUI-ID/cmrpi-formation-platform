const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl:
    process.env.DB_SSL === "true"
      ? { rejectUnauthorized: false }
      : false,
});

const ensureParametreBankColumns = async () => {
  const checkTable = await pool.query(
    `SELECT EXISTS (
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'parametres'
    ) AS exists`
  );

  if (!checkTable.rows[0]?.exists) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS parametres (
        id SERIAL PRIMARY KEY,
        nom_organisation VARCHAR(255),
        site_web VARCHAR(255),
        email_contact VARCHAR(255),
        telephone VARCHAR(50),
        adresse TEXT,
        facebook VARCHAR(255),
        linkedin VARCHAR(255),
        twitter VARCHAR(255),
        youtube VARCHAR(255),
        bank_name VARCHAR(255),
        bank_account_holder VARCHAR(255),
        rib VARCHAR(255),
        iban VARCHAR(255),
        bic_swift VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    return;
  }

  const existingColumns = await pool.query(
    `SELECT column_name, data_type, character_maximum_length
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'parametres'`
  );

  const knownColumns = new Map(
    existingColumns.rows.map((row) => [row.column_name, row])
  );

  const bankColumns = [
    ['bank_name', 'VARCHAR(255)'],
    ['bank_account_holder', 'VARCHAR(255)'],
    ['rib', 'VARCHAR(255)'],
    ['iban', 'VARCHAR(255)'],
    ['bic_swift', 'VARCHAR(255)'],
  ];

  for (const [columnName, columnType] of bankColumns) {
    if (!knownColumns.has(columnName)) {
      await pool.query(
        `ALTER TABLE parametres ADD COLUMN ${columnName} ${columnType}`
      );
      continue;
    }

    const columnInfo = knownColumns.get(columnName);
    if (
      columnInfo.data_type === 'character varying' &&
      Number(columnInfo.character_maximum_length || 0) < 255
    ) {
      await pool.query(
        `ALTER TABLE parametres ALTER COLUMN ${columnName} TYPE VARCHAR(255)`
      );
    }
  }
};

const connectDB = async () => {
  try {
    const result = await pool.query("SELECT NOW()");

    await ensureParametreBankColumns();

    console.log("✅ PostgreSQL connecté avec succès");
    console.log("🕒 Heure serveur :", result.rows[0].now);

    return true;
  } catch (error) {
    console.error("❌ Erreur PostgreSQL");
    console.error(error);

    return false;
  }
};

module.exports = {
  pool,
  connectDB,
};
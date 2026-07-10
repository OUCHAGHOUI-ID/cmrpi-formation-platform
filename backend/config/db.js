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

const connectDB = async () => {
  try {
    const result = await pool.query("SELECT NOW()");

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
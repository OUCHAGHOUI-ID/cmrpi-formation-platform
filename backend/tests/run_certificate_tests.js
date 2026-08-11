const { pool } = require('../config/db');

async function run() {
  try {
    // Check DB connectivity
    const now = new Date();
    console.log('Running certificate backend diagnostics at', now.toISOString());

    // 1) Distinct registration.status
    const regStatusRes = await pool.query('SELECT DISTINCT status FROM registrations');
    console.log('Distinct registration.status values:', regStatusRes.rows.map(r => r.status));

    // 2) Distinct payment.status
    const payStatusRes = await pool.query('SELECT DISTINCT status FROM payments');
    console.log('Distinct payment.status values:', payStatusRes.rows.map(r => r.status));

    // 3) Find candidate registrations for each test
    // Test 5: find a registration that is Confirmée, has a latest valid payment, session ended (end_date < today), and no certificate
    const validStatusList = ['payé','paid','validé','valide','Payé','Paid','Validé','Valide'];

    const candidatesRes = await pool.query(`
      SELECT r.registration_id, r.status as registration_status, r.session_id, s.start_date, s.end_date, f.title as formation_title, u.user_id, u.first_name, u.last_name
      FROM registrations r
      JOIN sessions s ON r.session_id = s.session_id
      JOIN formations f ON s.formation_id = f.formation_id
      JOIN users u ON r.user_id = u.user_id
      LEFT JOIN certificates c ON c.registration_id = r.registration_id
      WHERE r.status = 'Confirmée' AND c.certificate_id IS NULL
      ORDER BY r.registration_id
      LIMIT 50
    `);

    const rows = candidatesRes.rows || [];
    console.log('Number of candidate "Confirmée" registrations without certificate (sample):', rows.length);

    for (const row of rows) {
      const payments = await pool.query(`SELECT * FROM payments WHERE registration_id = $1 ORDER BY payment_date DESC, payment_id DESC`, [row.registration_id]);
      const latest = payments.rows[0];
      console.log('\nRegistration', row.registration_id, 'session end:', row.end_date, 'latest payment status:', latest && latest.status);
    }

    console.log('\nDiagnostics complete.');
    process.exit(0);
  } catch (err) {
    console.error('Error during diagnostics:', err.message);
    if (err.code === 'ECONNREFUSED' || err.message.includes('connect')) {
      console.error('Database connection failed. Check your DB env vars in backend/.env or environment variables (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).');
    }
    process.exit(1);
  }
}

run();

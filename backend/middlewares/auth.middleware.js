const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

exports.verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'change_me_for_production');
    req.user = decoded;
  } catch (error) {
    return res.status(401).json({ message: 'Token invalide ou expiré.' });
  }

  try {
    const result = await pool.query(
      `
        SELECT user_id, is_active
        FROM users
        WHERE user_id = $1
        LIMIT 1
      `,
      [req.user.user_id]
    );

    if (!result.rows[0] || !result.rows[0].is_active) {
      return res.status(401).json({ message: 'Utilisateur inactif ou introuvable.' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
};

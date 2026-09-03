const allowedFields = new Set([
  'notification_email',
  'notification_sms',
  'notification_push',
]);

const validatePreferencesUpdate = (req, res, next) => {
  const body = req.body;
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    errors.push({
      type: 'field',
      msg: 'Le corps de la requête doit être un objet.',
      path: '',
      location: 'body',
    });
  } else {
    const fields = Object.keys(body);

    if (fields.length === 0) {
      errors.push({
        type: 'field',
        msg: 'Au moins une préférence doit être fournie.',
        path: '',
        location: 'body',
      });
    }

    fields.forEach((field) => {
      if (!allowedFields.has(field)) {
        errors.push({
          type: 'field',
          msg: `Le champ ${field} n'est pas autorisé.`,
          path: field,
          location: 'body',
        });
      } else if (typeof body[field] !== 'boolean') {
        errors.push({
          type: 'field',
          msg: `Le champ ${field} doit être un booléen.`,
          path: field,
          location: 'body',
        });
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

module.exports = {
  validatePreferencesUpdate,
};
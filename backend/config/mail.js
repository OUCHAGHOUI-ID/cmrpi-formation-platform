const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Test de connexion au moment du démarrage — diagnostic temporaire.
transporter.verify((err, success) => {
  if (err) {
    console.error('SMTP verify failed:', {
      code: err && err.code,
      response: err && err.response,
      responseCode: err && err.responseCode,
      command: err && err.command,
      message: err && err.message,
    });
  } else {
    console.log('SMTP transporter is ready');
  }
});

const sendContactEmail = async (contact) => {
  const adminEmail = process.env.CONTACT_ADMIN_EMAIL;

  if (!adminEmail) {
    throw new Error("CONTACT_ADMIN_EMAIL n'est pas configuré.");
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error('Configuration SMTP incomplète.');
  }

  const mailOptions = {
    from: `"CMRPI - Formulaire de contact" <${process.env.SMTP_USER}>`,

    to: adminEmail,

    replyTo: contact.email,

    subject: `[CMRPI Contact] ${contact.subject}`,

    text: `\nNouveau message reçu depuis le site CMRPI.\n\nNom : ${contact.first_name} ${contact.last_name}\nEmail : ${contact.email}\nTéléphone : ${contact.phone || 'Non renseigné'}\n\nSujet : ${contact.subject}\n\nMessage :\n${contact.message}\n`,

    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">

        <h2>Nouveau message depuis le site CMRPI</h2>

        <p>
          <strong>Nom :</strong>
          ${contact.first_name} ${contact.last_name}
        </p>

        <p>
          <strong>Email :</strong>
          ${contact.email}
        </p>

        <p>
          <strong>Téléphone :</strong>
          ${contact.phone || 'Non renseigné'}
        </p>

        <p>
          <strong>Sujet :</strong>
          ${contact.subject}
        </p>

        <hr>

        <h3>Message</h3>

        <p>
          ${contact.message.replace(/\n/g, '<br>')}
        </p>

        <hr>

        <p>
          <strong>Répondre à :</strong>
          ${contact.email}
        </p>

      </div>
    `,
  };

  try {
    return await transporter.sendMail(mailOptions);
  } catch (error) {
    // Logs diagnostiques détaillés pour faciliter l'analyse.
    console.error('sendMail error:', {
      code: error && error.code,
      command: error && error.command,
      response: error && error.response,
      responseCode: error && error.responseCode,
      message: error && error.message,
    });

    throw error;
  }
};

module.exports = {
  transporter,
  sendContactEmail,
};
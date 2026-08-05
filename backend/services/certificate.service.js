const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const certificateModel = require('../models/certificate.model');
const registrationModel = require('../models/registration.model');
const paymentModel = require('../models/payment.model');
const notificationService = require('./notification.service');

const ensureCertificateDirectory = () => {
  const dirPath = path.join(__dirname, '..', 'uploads', 'certificates');
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
};

const generateCertificateNumber = async () => {
  const certificates = await certificateModel.getAllCertificates();
  const nextIndex = certificates.length + 1;
  return `CERT-${new Date().getFullYear()}-${String(nextIndex).padStart(3, '0')}`;
};

const buildPdfContent = (certificateNumber, learnerName, formationTitle, sessionName, issueDate) => {
  const lines = [
    'CMRPI',
    'CENTRE MAROCAIN DE RECHERCHE,',
    'DE PEDAGOGIE ET D\'INNOVATION',
    '',
    'CERTIFICAT DE RÉUSSITE',
    '',
    'Ce certificat est décerné à',
    learnerName,
    '',
    'pour avoir suivi avec succès la formation',
    formationTitle,
    sessionName,
    '',
    `Date d'émission : ${issueDate}`,
    `Numéro du certificat : ${certificateNumber}`,
    '',
    'Signature CMRPI',
  ];

  const pdfLines = lines.map((line) => `(${String(line).replace(/\(/g, '\\(').replace(/\)/g, '\\)')})`);
  const content = `BT /F1 14 Tf 50 760 Td ${pdfLines[0]} Tj T* ${pdfLines[1]} Tj T* ${pdfLines[2]} Tj T* T* ${pdfLines[4]} Tj T* T* ${pdfLines[6]} Tj T* ${pdfLines[7]} Tj T* T* ${pdfLines[9]} Tj T* ${pdfLines[10]} Tj T* ${pdfLines[11]} Tj T* T* ${pdfLines[13]} Tj T* ${pdfLines[14]} Tj T* T* ${pdfLines[16]} Tj ET`;

  return `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 1000 >>
stream
${content}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000062 00000 n 
0000000119 00000 n 
0000000208 00000 n 
0000000305 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
0
%%EOF
`;
};

exports.getAllCertificates = async () => {
  return await certificateModel.getAllCertificates();
};

exports.getCertificatesByUser = async (userId) => {
  return await certificateModel.getCertificatesByUser(userId);
};

exports.getCertificateById = async (certificateId, user) => {
  const certificate = await certificateModel.getCertificateById(certificateId);
  if (!certificate) {
    const error = new Error('Certificat introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role_name !== 'Administrateur' && certificate.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  return certificate;
};

exports.createCertificate = async (data, user) => {
  const registration = await registrationModel.getById(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role_name !== 'Administrateur' && registration.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  const payment = await paymentModel.findByRegistrationId(data.registration_id);
  if (!payment || String(payment.status).trim().toLowerCase() !== 'validé') {
    const error = new Error('Impossible de générer un certificat tant que le paiement n\'est pas validé.');
    error.statusCode = 400;
    throw error;
  }

  const existingCertificate = await certificateModel.findByRegistrationId(data.registration_id);
  if (existingCertificate) {
    const error = new Error('Cette inscription possède déjà un certificat.');
    error.statusCode = 409;
    throw error;
  }

  const certificateNumber = await generateCertificateNumber();
  const issueDate = data.issue_date || new Date().toISOString().slice(0, 10);
  const registrationDetails = await pool.query(`
    SELECT
      r.registration_id,
      u.first_name,
      u.last_name,
      s.session_name,
      f.title AS formation_title
    FROM registrations r
    JOIN users u ON r.user_id = u.user_id
    JOIN sessions s ON r.session_id = s.session_id
    JOIN formations f ON s.formation_id = f.formation_id
    WHERE r.registration_id = $1
    LIMIT 1
  `, [data.registration_id]);

  const registrationInfo = registrationDetails.rows[0];
  const learnerName = `${registrationInfo?.first_name || ''} ${registrationInfo?.last_name || ''}`.trim() || 'Apprenant';
  const formationTitle = registrationInfo?.formation_title || 'Formation';
  const sessionName = registrationInfo?.session_name || 'Session';

  const pdfFileName = `${certificateNumber}.pdf`;
  const pdfPath = path.join(ensureCertificateDirectory(), pdfFileName);
  const pdfUrl = `/uploads/certificates/${pdfFileName}`;
  const pdfContent = buildPdfContent(certificateNumber, learnerName, formationTitle, sessionName, issueDate);

  fs.writeFileSync(pdfPath, pdfContent, 'utf8');

  const payload = {
    registration_id: data.registration_id,
    certificate_number: certificateNumber,
    issue_date: issueDate,
    pdf_url: pdfUrl,
  };

  const created = await certificateModel.createCertificate(payload);

  (async () => {
    try {
      if (registration && registration.user_id) {
        await notificationService.notifyCertificateCreated({
          userId: Number(registration.user_id),
          formationTitle,
        });
      }
    } catch (err) {
      console.error('❌ Erreur notifications certificat :', err);
    }
  })();

  return created;
};

exports.updateCertificate = async (certificateId, data) => {
  const certificate = await certificateModel.getCertificateById(certificateId);
  if (!certificate) {
    const error = new Error('Certificat introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await certificateModel.updateCertificate(certificateId, data);
};

exports.deleteCertificate = async (certificateId) => {
  const certificate = await certificateModel.getCertificateById(certificateId);
  if (!certificate) {
    const error = new Error('Certificat introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await certificateModel.deleteCertificate(certificateId);
};

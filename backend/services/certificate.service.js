const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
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

const findExistingLogoPath = () => {
  const possibilities = [
    path.join(__dirname, '..', '..', 'frontend', 'public', 'cmrpi-logo.png'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'logo.png'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'logo.jpg'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'logo.jpeg'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'logo.png'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'logo.jpg'),
    path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'cmrpi.png'),
    path.join(__dirname, '..', '..', 'frontend', 'src', 'assets', 'logo.png'),
    path.join(__dirname, '..', '..', 'frontend', 'src', 'assets', 'logo.jpg'),
    path.join(__dirname, '..', '..', 'frontend', 'src', 'assets', 'hero.png'),
  ];

  return possibilities.find((candidate) => fs.existsSync(candidate)) || null;
};

const generateCertificateNumber = async () => {
  const year = new Date().getFullYear();
  const pattern = `CERT-${year}-%`;

  const result = await pool.query(
    `
      SELECT certificate_number
      FROM certificates
      WHERE certificate_number LIKE $1
      ORDER BY certificate_number DESC
      LIMIT 1
    `,
    [pattern]
  );

  let nextSequence = 1;
  const latestNumber = result.rows[0]?.certificate_number;
  if (latestNumber) {
    const match = String(latestNumber).match(/(\d+)$/);
    if (match) {
      nextSequence = Number(match[1]) + 1;
    }
  }

  return `CERT-${year}-${String(nextSequence).padStart(3, '0')}`;
};

const buildPdfContent = async (certificateNumber, learnerName, formationTitle, sessionName, startDate, endDate, issueDate) => {
  const pdfDir = ensureCertificateDirectory();
  const pdfPath = path.join(pdfDir, `${certificateNumber}.pdf`);
  const logoPath = findExistingLogoPath();
  console.log('[CERTIFICATE PDF] Logo CMRPI sélectionné :', logoPath || 'Aucun logo existant dans le projet (utilisation du texte CMRPI dans le PDF)');
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 25,
    bufferPages: true,
    autoFirstPage: true,
  });

  const output = fs.createWriteStream(pdfPath);

  await new Promise((resolve, reject) => {
    output.on('finish', resolve);
    output.on('error', reject);
    doc.pipe(output);

    const formatDate = (value) => {
      if (!value) return '-';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 25;
    const contentWidth = pageWidth - margin * 2;
    const centerX = pageWidth / 2;
    const borderColor = '#1d4ed8';
    const darkBlue = '#0f172a';
    const mediumBlue = '#1d4ed8';
    const softBorder = '#cbd5e1';

    doc.save();
    doc.lineWidth(2)
      .strokeColor(borderColor)
      .rect(margin / 2, margin / 2, pageWidth - margin, pageHeight - margin)
      .stroke();

    doc.lineWidth(0.7)
      .strokeColor(softBorder)
      .rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2)
      .stroke();
    doc.restore();

    let y = margin + 12;
       // Logo agrandi
    const logoSize = 100;

    // Position du logo
    const logoY = 42;

    if (logoPath) {
      try {
        doc.image(
          logoPath,
          centerX - logoSize / 2,
          logoY,
          {
            fit: [logoSize, logoSize],
            align: 'center',
            valign: 'center'
          }
        );
      } catch (error) {
        console.warn(
          'Impossible de charger le logo CMRPI :',
          error.message
        );

        doc
          .font('Helvetica-Bold')
          .fontSize(24)
          .fillColor(blue)
          .text(
            'CMRPI',
            innerMargin,
            logoY + 30,
            {
              width: contentWidth,
              align: 'center'
            }
          );
      }
    } else {
      doc
        .font('Helvetica-Bold')
        .fontSize(24)
        .fillColor(blue)
        .text(
          'CMRPI',
          innerMargin,
          logoY + 30,
          {
            width: contentWidth,
            align: 'center'
          }
        );
    }
    y += logoSize + 10;

    doc.fillColor(mediumBlue)
      .font('Helvetica-Bold')
      .fontSize(11)
      .text('CENTRE DE FORMATION CMRPI', margin, y, { width: contentWidth, align: 'center', characterSpacing: 1 });
    y += 22;

    doc.fillColor(darkBlue)
      .font('Helvetica-Bold')
      .fontSize(30)
      .text('CERTIFICAT DE FORMATION', margin, y, { width: contentWidth, align: 'center' });
    y += 34;

    doc.strokeColor(softBorder)
      .lineWidth(1)
      .moveTo(centerX - 140, y)
      .lineTo(centerX - 25, y)
      .stroke();

    doc.circle(centerX, y, 4)
      .fillColor(mediumBlue)
      .fill();

    doc.strokeColor(softBorder)
      .lineWidth(1)
      .moveTo(centerX + 25, y)
      .lineTo(centerX + 140, y)
      .stroke();
    y += 30;

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(13)
      .text('Nous certifions que', margin, y, { width: contentWidth, align: 'center' });
    y += 22;

    doc.fillColor(darkBlue)
      .font('Helvetica-Bold')
      .fontSize(26)
      .text(learnerName, margin, y, { width: contentWidth, align: 'center' });
    y += 34;

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(12)
      .text('a suivi avec succès la formation', margin, y, { width: contentWidth, align: 'center' });
    y += 24;

    const blockWidth = Math.min(contentWidth, 520);
    const blockX = (pageWidth - blockWidth) / 2;
    const blockHeight = 50;

    doc.roundedRect(blockX, y, blockWidth, blockHeight, 12)
      .fillAndStroke('#eff6ff', '#bfdbfe');

    doc.fillColor(darkBlue)
      .font('Helvetica-Bold')
      .fontSize(18)
      .text(formationTitle, blockX + 18, y + 16, { width: blockWidth - 36, align: 'center' });
    y += blockHeight + 24;

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(11)
      .text(`Session : ${sessionName || '-'}`, margin, y, { width: contentWidth, align: 'center' });
    y += 18;

    doc.text(`Du ${formatDate(startDate)} au ${formatDate(endDate)}`, margin, y, { width: contentWidth, align: 'center' });
    y += 28;

    doc.strokeColor(softBorder)
      .lineWidth(1)
      .moveTo(margin + 18, y)
      .lineTo(pageWidth - margin - 18, y)
      .stroke();
    y += 18;

    const leftColumnX = margin + 18;
    const rightColumnX = pageWidth / 2 + 10;
    const columnWidth = pageWidth / 2 - margin - 28;

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(10)
      .text("Date d'émission :", leftColumnX, y, { width: columnWidth, align: 'left' });

    doc.fillColor(darkBlue)
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(formatDate(issueDate), leftColumnX, y + 16, { width: columnWidth, align: 'left' });

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(10)
      .text('Signature', rightColumnX, y, { width: columnWidth, align: 'left' });

    doc.moveTo(rightColumnX, y + 24)
      .lineTo(rightColumnX + 170, y + 24)
      .strokeColor('#94a3b8')
      .lineWidth(1)
      .stroke();

    doc.fillColor('#475569')
      .font('Helvetica')
      .fontSize(10)
      .text('Centre de formation', rightColumnX, y + 30, { width: columnWidth, align: 'left' });
    doc.text('CMRPI', rightColumnX, y + 42, { width: columnWidth, align: 'left' });

    const footerY = pageHeight - margin - 26;
    doc.fillColor('#94a3b8')
      .font('Helvetica')
      .fontSize(10)
      .text('CMRPI • Centre de formation', margin, footerY, { width: contentWidth, align: 'center' });

    doc.end();
  });

  return pdfPath;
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
  // Only admins can generate certificates
  if (!user || user.role_name !== 'Administrateur') {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  // 1. Récupérer l'inscription avec détails
  const registration = await registrationModel.getByIdWithDetails(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  // 2. Vérifier le statut de l'inscription
  if (String(registration.status).trim() !== 'Confirmée') {
    const error = new Error('Inscription non confirmée.');
    error.statusCode = 400;
    throw error;
  }

  // 3. Vérifier la session et sa date de fin
  const sessionEnd = registration.end_date || registration.session_end_date || registration.session?.end_date;
  if (!sessionEnd) {
    const error = new Error('Session introuvable pour cette inscription.');
    error.statusCode = 404;
    throw error;
  }

  const sessionEndDate = new Date(sessionEnd);
  const now = new Date();
  // considérer la session terminée uniquement si sessionEndDate < CURRENT_DATE (date uniquement)
  if (isNaN(sessionEndDate.getTime())) {
    const error = new Error('Date de fin de session invalide.');
    error.statusCode = 400;
    throw error;
  }

  const sessionEndDateOnly = new Date(sessionEndDate.getFullYear(), sessionEndDate.getMonth(), sessionEndDate.getDate());
  const todayDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Si sessionEndDate >= today => session pas encore terminée
  if (sessionEndDateOnly >= todayDateOnly) {
    const error = new Error('La session de formation n\'est pas encore terminée.');
    error.statusCode = 400;
    throw error;
  }

  // 4. Récupérer le paiement le plus récent pour cette inscription
  const payments = await paymentModel.getPaymentsByRegistrationId(data.registration_id);
  const latestPayment = Array.isArray(payments) && payments.length > 0 ? payments[0] : null;
  if (!latestPayment) {
    const error = new Error('Paiement introuvable pour cette inscription.');
    error.statusCode = 400;
    throw error;
  }

  const validStatuses = ['payé', 'paid', 'validé', 'valide', 'Payé', 'Paid', 'Validé', 'Valide'];
  const paymentStatusNormalized = String(latestPayment.status || '').trim();
  if (!validStatuses.map(s => s.toLowerCase()).includes(paymentStatusNormalized.toLowerCase())) {
    const error = new Error('Paiement non validé.');
    error.statusCode = 400;
    throw error;
  }

  // 5. Vérifier qu'aucun certificat n'existe déjà
  const existingCertificate = await certificateModel.findByRegistrationId(data.registration_id);
  if (existingCertificate) {
    const error = new Error('Cette inscription possède déjà un certificat.');
    error.statusCode = 409;
    throw error;
  }

  // 6. Générer un numéro de certificat avant l'INSERT pour respecter la contrainte NOT NULL
  const issueDate = data.issue_date || new Date().toISOString().slice(0, 10);
  const certificateNumber = await generateCertificateNumber();

  const placeholder = {
    registration_id: data.registration_id,
    certificate_number: certificateNumber,
    issue_date: issueDate,
    pdf_url: null,
  };

  const created = await certificateModel.createCertificate(placeholder);

  // 7. Préparer le PDF et l'enregistrer
  const learnerName = `${registration.first_name || ''} ${registration.last_name || ''}`.trim();
  const formationTitle = registration.formation_title || registration.formation?.title || 'Formation';
  const sessionName = registration.session_name || registration.session?.session_name || 'Session';
  const sessionStart = registration.start_date || registration.session_start_date || registration.session?.start_date || null;

  const pdfFileName = `${certificateNumber}.pdf`;
  const pdfPath = path.join(ensureCertificateDirectory(), pdfFileName);
  const pdfUrl = `/uploads/certificates/${pdfFileName}`;

  const payload = {
    certificate_number: certificateNumber,
    learner_name: learnerName,
    formation_name: formationTitle,
    session_name: sessionName,
    start_date: sessionStart,
    end_date: sessionEnd,
    issue_date: issueDate,
    pdf_path: pdfPath,
    logo_path: findExistingLogoPath(),
  };

  console.log('[CERTIFICATE PDF] Données utilisées pour le rendu :', JSON.stringify(payload, null, 2));

  await buildPdfContent(certificateNumber, learnerName, formationTitle, sessionName, sessionStart, sessionEnd, issueDate);

  // 8. Mettre à jour le pdf_url du certificat créé
  const updated = await certificateModel.updateCertificate(created.certificate_id, {
    certificate_number: certificateNumber,
    issue_date: issueDate,
    pdf_url: pdfUrl,
  });

  // 10. Envoyer notification (ne doit pas bloquer la création)
  (async () => {
    try {
      const userId = registration.user_id || registration.user?.user_id;
      if (userId) {
        await notificationService.notifyCertificateCreated({ userId: Number(userId), formationTitle });
      }
    } catch (err) {
      console.error('❌ Erreur notifications certificat :', err);
    }
  })();

  return updated;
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

exports.buildPdfContent = buildPdfContent;

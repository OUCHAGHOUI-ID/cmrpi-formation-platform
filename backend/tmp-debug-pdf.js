const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const service = require('./services/certificate.service');

const originalAddPage = PDFDocument.prototype.addPage;
PDFDocument.prototype.addPage = function(options) {
  console.error('addPage called', options, new Error().stack.split('\n').slice(1, 8).join('\n'));
  return originalAddPage.call(this, options);
};

(async () => {
  try {
    const out = await service.buildPdfContent('CERT-2026-TEST', 'Ahmed Ali', 'ML DL IA', 'Meknes', '2026-08-01', '2026-08-05', '2026-08-07');
    console.log('generated', out);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();

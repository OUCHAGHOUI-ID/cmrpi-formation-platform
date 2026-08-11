const PDFDocument = require('pdfkit');
const fs = require('fs');
const service = require('./services/certificate.service');

const originalAddPage = PDFDocument.prototype.addPage;
const originalText = PDFDocument.prototype.text;
let addPageCount = 0;
let textCount = 0;

PDFDocument.prototype.addPage = function (opts) {
  addPageCount++;
  console.log('addPage called', addPageCount, new Error().stack.split('\n').slice(1, 5).join('\n'));
  return originalAddPage.call(this, opts);
};

PDFDocument.prototype.text = function (str, x, y, options) {
  textCount++;
  console.log(`TEXT #${textCount} start y=${this.y} page=${this.page ? this.page.index : 'N'} str=${String(str).slice(0,40).replace(/\n/g,' ')}...`);
  const result = originalText.call(this, str, x, y, options);
  console.log(`TEXT #${textCount} end y=${this.y} page=${this.page ? this.page.index : 'N'} addPageCount=${addPageCount}`);
  return result;
};

(async () => {
  try {
    const out = await service.buildPdfContent('CERT-2026-TEST', 'Ahmed Ali', 'ML DL IA', 'Meknes', '2026-08-01', '2026-08-05', '2026-08-07');
    console.log('generated', out, 'addPageCount', addPageCount);
  } catch (err) {
    console.error(err);
  }
})();

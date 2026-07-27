(async () => {
  try {
    const documentService = require('../services/document.service');

    const payload = {
      registration_id: 6,
      title: 'Test document from script',
    };

    // Simulate multer file object
    const file = { filename: 'test-from-script.pdf', path: 'uploads/documents/test-from-script.pdf' };

    const result = await documentService.createDocument({ ...payload, file });
    console.log('CREATE RESULT:', result);
  } catch (err) {
    console.error('ERROR:', err && err.message ? err.message : err);
    if (err && err.stack) console.error(err.stack);
    process.exit(1);
  }
})();

const fs = require('fs');
const cert = require('./services/certificate.service');
(async () => {
  const cases = [
    ['CERT-2026-001', 'Ahmed Ali', 'ML DL IA', 'meknes', '2026-07-30', '2026-08-06', '2026-08-07'],
    ['CERT-2026-002', 'Fatima Zahra', 'Développement Web Full Stack', 'Rabat', '2026-08-10', '2026-08-20', '2026-08-21'],
    ['CERT-2026-003', 'Mohamed Amine El Mansouri', 'Cybersécurité et Administration des Systèmes', 'Casablanca - Session Été 2026', '2026-09-01', '2026-09-15', '2026-09-16']
  ];

  for (const c of cases) {
    const out = await cert.buildPdfContent(...c);
    const stat = fs.statSync(out);
    const raw = fs.readFileSync(out).toString('latin1');
    console.log(JSON.stringify({
      case: c[0],
      size: stat.size,
      pdfOk: raw.includes('%PDF-'),
      cmrpi: raw.includes('CMRPI'),
      name: raw.includes(c[1].split(' ')[0]) || raw.includes(c[1].toUpperCase().split(' ')[0]),
      formation: raw.includes(c[2].slice(0, 12)),
      session: raw.includes(c[3].slice(0, 10))
    }));
  }
})();

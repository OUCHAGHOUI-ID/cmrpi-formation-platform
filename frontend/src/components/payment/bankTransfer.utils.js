const STATUS_LABELS = {
  PENDING: 'En attente',
  VALIDATED: 'Validé',
  PAID: 'Validé',
  REJECTED: 'Refusé',
};

const STATUS_STYLES = {
  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  VALIDATED: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  PAID: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  REJECTED: 'border-rose-200 bg-rose-50 text-rose-800',
};

export const getBankTransferStatus = (status) => {
  const normalized = String(status || '').trim().toUpperCase();
  return {
    label: STATUS_LABELS[normalized] || status || '—',
    className: STATUS_STYLES[normalized] || 'border-slate-200 bg-slate-50 text-slate-700',
  };
};

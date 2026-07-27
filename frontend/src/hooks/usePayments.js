import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import paymentService from '../services/payment.service';

export default function usePayments() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchPayments = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await paymentService.getAdminPayments();
      const normalized = Array.isArray(data)
        ? data.map((p) => ({
            id: p.payment_id || p.id,
            formation: p.formation_title || p.formation || (p.formation?.title ?? '-'),
            learner: [p.first_name, p.last_name].filter(Boolean).join(' ').trim() || '-',
            email: p.email || '-',
            amount: p.amount ?? p.montant ?? 0,
            date: p.payment_date || p.created_at || p.date || null,
            method: p.payment_method || p.method || p.methode || '-',
            reference: p.transaction_reference || p.reference || p.ref || '-',
            status: p.status || p.statut || '-',
            raw: p,
          }))
        : [];

      setPayments(normalized);
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Impossible de charger les paiements.';
      setError(message);
      toast.error(message);
      setPayments([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const stats = useMemo(() => {
    const totalEncaisse = payments.reduce(
      (sum, p) => sum + (Number(p.amount) || 0) * ((String(p.status || '').toLowerCase() === 'validé' || String(p.status || '').toLowerCase() === 'payé' || String(p.status || '').toLowerCase() === 'valide') ? 1 : 0),
      0,
    );
    const validatedCount = payments.filter((p) => ['validé', 'payé', 'valide'].includes(String(p.status || '').toLowerCase())).length;
    const pendingCount = payments.filter((p) => ['en attente', 'pending'].includes(String(p.status || '').toLowerCase())).length;

    return { totalEncaisse, validatedCount, pendingCount };
  }, [payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) => (
      (p.formation || '').toLowerCase().includes(q) ||
      (p.learner || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.reference || '').toLowerCase().includes(q) ||
      (p.method || '').toLowerCase().includes(q) ||
      (p.status || '').toLowerCase().includes(q)
    ));
  }, [payments, search]);

  return {
    payments,
    isLoading,
    error,
    search,
    setSearch,
    fetchPayments,
    stats,
    filtered,
  };
}

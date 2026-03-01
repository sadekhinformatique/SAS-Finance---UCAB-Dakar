import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Book, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export default function Ledger() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We'll fetch income and expenses and merge them for the ledger view
    // In a real app, the 'transactions' table would be populated by triggers or service logic
    // For this demo, we'll combine them on the fly or fetch from a dedicated endpoint if we had one
    Promise.all([
      apiFetch('/income'),
      apiFetch('/expenses')
    ]).then(([inc, exp]) => {
      const combined = [
        ...inc.map((i: any) => ({ ...i, ledgerType: 'INCOME' })),
        ...exp.filter((e: any) => e.approved_treasurer && e.validated_president).map((e: any) => ({ ...e, ledgerType: 'EXPENSE' }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      setTransactions(combined);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden">
        <div className="p-6 border-bottom border-black/5 bg-[#F5F5F0]/30 flex items-center gap-2">
          <Book className="w-5 h-5 text-[#5A5A40]" />
          <h3 className="font-bold text-[#141414]">Grand Livre des Comptes</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F5F0]/50">
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Référence / Libellé</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest text-right">Débit (Entrée)</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest text-right">Crédit (Sortie)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {transactions.map((t, idx) => (
              <tr key={idx} className="hover:bg-[#F5F5F0]/30 transition-colors">
                <td className="px-6 py-4 text-sm font-mono">{t.date}</td>
                <td className="px-6 py-4">
                  <div className="text-sm font-bold">{t.description}</div>
                  <div className="text-[10px] text-[#5A5A40] uppercase tracking-widest">{t.type || t.category_name}</div>
                </td>
                <td className="px-6 py-4 text-right">
                  {t.ledgerType === 'INCOME' ? (
                    <span className="text-emerald-600 font-bold flex items-center justify-end gap-1">
                      {t.amount.toLocaleString()} <ArrowUpRight className="w-3 h-3" />
                    </span>
                  ) : '-'}
                </td>
                <td className="px-6 py-4 text-right">
                  {t.ledgerType === 'EXPENSE' ? (
                    <span className="text-rose-600 font-bold flex items-center justify-end gap-1">
                      {t.amount.toLocaleString()} <ArrowDownLeft className="w-3 h-3" />
                    </span>
                  ) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

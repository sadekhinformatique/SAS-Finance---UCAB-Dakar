import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Plus, CheckCircle, Clock, XCircle, FileText, User, Tag } from 'lucide-react';
import { motion } from 'motion/react';

export default function Expenses() {
  const { user } = useAuthStore();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    date: new Date().toISOString().split('T')[0],
    category_id: '',
    description: '',
    amount: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [exp, cats] = await Promise.all([
      apiFetch('/expenses'),
      apiFetch('/categories')
    ]);
    setExpenses(exp);
    setCategories(cats);
    if (cats.length > 0) setNewExpense(prev => ({ ...prev, category_id: cats[0].id }));
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/expenses', {
        method: 'POST',
        body: JSON.stringify({ ...newExpense, amount: parseFloat(newExpense.amount) })
      });
      setShowModal(false);
      loadData();
      setNewExpense({ date: new Date().toISOString().split('T')[0], category_id: categories[0]?.id || '', description: '', amount: '' });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await apiFetch(`/expenses/${id}/approve`, { method: 'PATCH' });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const canApprove = user?.role === 'Trésorier' || user?.role === 'Président';

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-[#5A5A40]">Registre des Dépenses</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-[#5A5A40] text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-[#4A4A30] transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          Nouvelle Demande
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F5F0]/50">
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Date / Catégorie</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Description</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Statut</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest text-right">Montant</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {expenses.map((item) => (
              <tr key={item.id} className="hover:bg-[#F5F5F0]/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="text-sm font-bold">{item.date}</div>
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#5A5A40]/60 mt-1">
                    <Tag className="w-3 h-3" /> {item.category_name}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-[#141414]">{item.description}</div>
                  <div className="flex items-center gap-1 text-[10px] text-[#5A5A40] italic mt-1">
                    <User className="w-3 h-3" /> Demandé par {item.requester_name}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <StatusBadge label="Trésorier" active={item.approved_treasurer} />
                    <StatusBadge label="Président" active={item.validated_president} />
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="font-bold text-rose-600">
                    -{item.amount.toLocaleString()} FCFA
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  {canApprove && (
                    <div className="flex justify-center gap-2">
                      {((user?.role === 'Trésorier' && !item.approved_treasurer) || 
                        (user?.role === 'Président' && !item.validated_president)) && (
                        <button 
                          onClick={() => handleApprove(item.id)}
                          className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
                          title="Approuver"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bold mb-6">Demande de Dépense</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Date</label>
                <input type="date" required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newExpense.date} onChange={e => setNewExpense({...newExpense, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Catégorie</label>
                <select className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newExpense.category_id} onChange={e => setNewExpense({...newExpense, category_id: e.target.value})}>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Description</label>
                <textarea required className="w-full p-3 bg-[#F5F5F0] rounded-xl" rows={3} value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Montant (FCFA)</label>
                <input type="number" required className="w-full p-3 bg-[#F5F5F0] rounded-xl font-bold text-lg" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} />
              </div>
              <div className="flex gap-4 mt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-black/10 rounded-xl font-bold hover:bg-gray-50">Annuler</button>
                <button type="submit" className="flex-1 py-3 bg-[#5A5A40] text-white rounded-xl font-bold shadow-lg">Soumettre</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ label, active }: { label: string, active: boolean }) {
  return (
    <div className={`flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full w-fit ${active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
      {active ? <CheckCircle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
      {label}
    </div>
  );
}

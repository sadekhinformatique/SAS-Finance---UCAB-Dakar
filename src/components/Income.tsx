import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Plus, Search, Calendar, Tag, User } from 'lucide-react';
import { motion } from 'motion/react';

export default function Income() {
  const [income, setIncome] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Cotisation',
    description: '',
    amount: ''
  });

  useEffect(() => {
    loadIncome();
  }, []);

  const loadIncome = () => {
    apiFetch('/income').then(setIncome).finally(() => setLoading(false));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/income', {
        method: 'POST',
        body: JSON.stringify({ ...newEntry, amount: parseFloat(newEntry.amount) })
      });
      setShowModal(false);
      loadIncome();
      setNewEntry({ date: new Date().toISOString().split('T')[0], type: 'Cotisation', description: '', amount: '' });
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-[#5A5A40]">Registre des Entrées</h3>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-[#5A5A40] text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-[#4A4A30] transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          Nouvelle Entrée
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F5F0]/50">
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Date / Type</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Description</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Responsable</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest text-right">Montant</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {income.map((item) => (
              <tr key={item.id} className="hover:bg-[#F5F5F0]/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Calendar className="w-4 h-4 text-[#5A5A40]" />
                    {item.date}
                  </div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#5A5A40]/60 mt-1">
                    {item.type}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-[#141414]">{item.description}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-xs">
                    <User className="w-3 h-3" /> {item.responsible_name}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="font-bold text-emerald-600">
                    +{item.amount.toLocaleString()} FCFA
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {income.length === 0 && !loading && (
          <div className="p-12 text-center text-[#5A5A40] italic">
            Aucune entrée enregistrée.
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bold mb-6">Ajouter une Entrée</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Date</label>
                <input type="date" required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newEntry.date} onChange={e => setNewEntry({...newEntry, date: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Type</label>
                <select className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newEntry.type} onChange={e => setNewEntry({...newEntry, type: e.target.value})}>
                  <option>Cotisation</option>
                  <option>Don</option>
                  <option>Sponsoring</option>
                  <option>Vente</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Description</label>
                <textarea required className="w-full p-3 bg-[#F5F5F0] rounded-xl" rows={3} value={newEntry.description} onChange={e => setNewEntry({...newEntry, description: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Montant (FCFA)</label>
                <input type="number" required className="w-full p-3 bg-[#F5F5F0] rounded-xl font-bold text-lg" value={newEntry.amount} onChange={e => setNewEntry({...newEntry, amount: e.target.value})} />
              </div>
              <div className="flex gap-4 mt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border border-black/10 rounded-xl font-bold hover:bg-gray-50">Annuler</button>
                <button type="submit" className="flex-1 py-3 bg-[#5A5A40] text-white rounded-xl font-bold shadow-lg">Enregistrer</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

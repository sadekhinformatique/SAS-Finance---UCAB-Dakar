import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { UserPlus, Search, Mail, Phone, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

export default function Members() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [newMember, setNewMember] = useState({
    first_name: '', last_name: '', birth_date: '', major: 'Informatique de gestion', level: 'Licence 1', card_number: '', phone: '', email: ''
  });

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = () => {
    apiFetch('/members').then(setMembers).finally(() => setLoading(false));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/members', {
        method: 'POST',
        body: JSON.stringify(newMember)
      });
      setShowModal(false);
      loadMembers();
      setNewMember({ first_name: '', last_name: '', birth_date: '', major: 'Informatique de gestion', level: 'Licence 1', card_number: '', phone: '', email: '' });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredMembers = members.filter(m => 
    `${m.first_name} ${m.last_name}`.toLowerCase().includes(search.toLowerCase()) ||
    m.card_number.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5A5A40]/50" />
          <input 
            type="text" 
            placeholder="Rechercher un membre (Nom ou Carte)..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-black/5 rounded-2xl focus:ring-2 focus:ring-[#5A5A40] transition-all shadow-sm"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-[#5A5A40] text-white px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 hover:bg-[#4A4A30] transition-colors shadow-md"
        >
          <UserPlus className="w-5 h-5" />
          Ajouter un Membre
        </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F5F5F0]/50">
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Membre</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Filière / Niveau</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Contact</th>
              <th className="px-6 py-4 text-xs font-bold text-[#5A5A40] uppercase tracking-widest">Carte</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {filteredMembers.map((member) => (
              <tr key={member.id} className="hover:bg-[#F5F5F0]/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-[#141414]">{member.first_name} {member.last_name}</div>
                  <div className="text-xs text-[#5A5A40] italic">{member.birth_date}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm">
                    <GraduationCap className="w-4 h-4 text-[#5A5A40]" />
                    {member.major}
                  </div>
                  <div className="text-xs font-semibold text-[#5A5A40]/70">{member.level}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-xs">
                    <Mail className="w-3 h-3" /> {member.email}
                  </div>
                  <div className="flex items-center gap-2 text-xs mt-1">
                    <Phone className="w-3 h-3" /> {member.phone}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="font-mono text-xs bg-[#F5F5F0] px-2 py-1 rounded-lg border border-black/5">
                    {member.card_number}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredMembers.length === 0 && !loading && (
          <div className="p-12 text-center text-[#5A5A40] italic">
            Aucun membre trouvé.
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[40px] p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <h3 className="text-2xl font-bold mb-6">Nouveau Membre</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Prénom</label>
                <input required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.first_name} onChange={e => setNewMember({...newMember, first_name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Nom</label>
                <input required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.last_name} onChange={e => setNewMember({...newMember, last_name: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Date de Naissance</label>
                <input type="date" required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.birth_date} onChange={e => setNewMember({...newMember, birth_date: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Numéro de Carte</label>
                <input required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.card_number} onChange={e => setNewMember({...newMember, card_number: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Filière</label>
                <select className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.major} onChange={e => setNewMember({...newMember, major: e.target.value})}>
                  <option>Année préparatoire</option>
                  <option>Administration</option>
                  <option>Électromécanique</option>
                  <option>Informatique de gestion</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Niveau</label>
                <select className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.level} onChange={e => setNewMember({...newMember, level: e.target.value})}>
                  <option>Année préparatoire</option>
                  <option>Licence 1</option>
                  <option>Licence 2</option>
                  <option>Licence 3</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Téléphone</label>
                <input required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.phone} onChange={e => setNewMember({...newMember, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-2">Email</label>
                <input type="email" required className="w-full p-3 bg-[#F5F5F0] rounded-xl" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
              </div>
              <div className="md:col-span-2 flex gap-4 mt-4">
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

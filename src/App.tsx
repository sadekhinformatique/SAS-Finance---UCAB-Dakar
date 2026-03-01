import React, { useState } from 'react';
import { useAuthStore } from './store/authStore';
import { LogIn, ShieldCheck, CreditCard, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import Dashboard from './components/Dashboard';
import Members from './components/Members';
import Income from './components/Income';
import Expenses from './components/Expenses';
import Logs from './components/Logs';
import Ledger from './components/Ledger';
import Sidebar from './components/Sidebar';

export default function App() {
  const { user, setAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loginForm, setLoginForm] = useState({ card: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ card_number: loginForm.card, password: loginForm.password }),
      });
      const data = await res.json();
      if (res.ok) {
        setAuth(data.user, data.token);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-black/5"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-[#5A5A40] rounded-2xl flex items-center justify-center mb-4 shadow-lg">
              <ShieldCheck className="text-white w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-[#141414] text-center">SAS Finance</h1>
            <p className="text-sm text-[#5A5A40] italic text-center mt-1">Amicale des étudiants de l'UCAB</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A5A40] mb-2">Carte Étudiant</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5A5A40]/50" />
                <input 
                  type="text" 
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#F5F5F0] border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40] transition-all"
                  placeholder="Numéro de carte"
                  value={loginForm.card}
                  onChange={e => setLoginForm({ ...loginForm, card: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A5A40] mb-2">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#5A5A40]/50" />
                <input 
                  type="password" 
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#F5F5F0] border-none rounded-xl focus:ring-2 focus:ring-[#5A5A40] transition-all"
                  placeholder="••••••••"
                  value={loginForm.password}
                  onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>

            {error && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-sm text-center font-medium"
              >
                {error}
              </motion.p>
            )}

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-[#5A5A40] text-white py-3 rounded-xl font-semibold hover:bg-[#4A4A30] transition-colors flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {loading ? 'Connexion...' : (
                <>
                  <LogIn className="w-5 h-5" />
                  Se connecter
                </>
              )}
            </button>
          </form>
          
          <p className="mt-8 text-center text-[10px] text-[#5A5A40]/60 uppercase tracking-[0.2em]">
            Système d'Assistance au Suivi des Finances
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F0] flex font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#141414] capitalize">
              {activeTab.replace('_', ' ')}
            </h2>
            <p className="text-[#5A5A40] italic text-sm">Bienvenue, {user.name} ({user.role})</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-[#5A5A40] uppercase tracking-tighter">Session Active</p>
              <p className="text-sm font-mono">{new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </header>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'membres' && <Members />}
          {activeTab === 'entrées' && <Income />}
          {activeTab === 'dépenses' && <Expenses />}
          {activeTab === 'grand_livre' && <Ledger />}
          {activeTab === 'journal' && <Logs />}
        </motion.div>
      </main>
    </div>
  );
}

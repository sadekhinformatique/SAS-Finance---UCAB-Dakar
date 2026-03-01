import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { TrendingUp, TrendingDown, Wallet, Users, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { motion } from 'motion/react';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/stats').then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse space-y-4">
    <div className="h-32 bg-white rounded-3xl"></div>
    <div className="grid grid-cols-3 gap-4">
      <div className="h-32 bg-white rounded-3xl"></div>
      <div className="h-32 bg-white rounded-3xl"></div>
      <div className="h-32 bg-white rounded-3xl"></div>
    </div>
  </div>;

  const data = [
    { name: 'Entrées', value: stats.totalIncome, color: '#5A5A40' },
    { name: 'Dépenses', value: stats.totalExpenses, color: '#A5A58D' },
  ];

  const isLowBalance = stats.balance < 50000;

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Solde Actuel" 
          value={`${stats.balance.toLocaleString()} FCFA`} 
          icon={<Wallet className="w-6 h-6" />}
          color="bg-[#5A5A40]"
          alert={isLowBalance}
        />
        <StatCard 
          title="Total Entrées" 
          value={`${stats.totalIncome.toLocaleString()} FCFA`} 
          icon={<TrendingUp className="w-6 h-6" />}
          color="bg-emerald-600"
        />
        <StatCard 
          title="Total Dépenses" 
          value={`${stats.totalExpenses.toLocaleString()} FCFA`} 
          icon={<TrendingDown className="w-6 h-6" />}
          color="bg-rose-600"
        />
        <StatCard 
          title="Membres" 
          value={stats.memberCount} 
          icon={<Users className="w-6 h-6" />}
          color="bg-blue-600"
        />
      </div>

      {/* Charts & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[32px] shadow-sm border border-black/5">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            Aperçu Financier
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f5f5f0' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          {isLowBalance && (
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-rose-50 border border-rose-200 p-6 rounded-[32px] flex items-start gap-4"
            >
              <AlertCircle className="text-rose-600 w-8 h-8 shrink-0" />
              <div>
                <h4 className="font-bold text-rose-900">Alerte Solde Critique</h4>
                <p className="text-sm text-rose-700 mt-1">Le solde est inférieur au seuil de sécurité (50 000 FCFA).</p>
              </div>
            </motion.div>
          )}

          <div className="bg-[#5A5A40] text-white p-8 rounded-[32px] shadow-lg relative overflow-hidden">
            <div className="relative z-10">
              <h4 className="text-sm font-bold uppercase tracking-widest opacity-80">Prochain Audit</h4>
              <p className="text-2xl font-serif italic mt-2">15 Mars 2026</p>
              <button className="mt-6 bg-white/20 hover:bg-white/30 px-6 py-2 rounded-full text-sm transition-colors backdrop-blur-sm">
                Voir le planning
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, alert }: any) {
  return (
    <div className={`bg-white p-6 rounded-[32px] shadow-sm border ${alert ? 'border-rose-300 bg-rose-50' : 'border-black/5'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`${color} p-3 rounded-2xl text-white shadow-md`}>
          {icon}
        </div>
        {alert && <span className="text-[10px] font-bold text-rose-600 uppercase tracking-tighter bg-rose-100 px-2 py-1 rounded-full">Critique</span>}
      </div>
      <p className="text-xs font-bold text-[#5A5A40] uppercase tracking-widest opacity-60">{title}</p>
      <p className="text-2xl font-bold text-[#141414] mt-1">{value}</p>
    </div>
  );
}

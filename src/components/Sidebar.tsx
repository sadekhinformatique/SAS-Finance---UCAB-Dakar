import React from 'react';
import { LayoutDashboard, Users, TrendingUp, TrendingDown, History, LogOut, ShieldCheck, Book } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Sidebar({ activeTab, setActiveTab }: any) {
  const { logout } = useAuthStore();

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'membres', label: 'Membres', icon: <Users className="w-5 h-5" /> },
    { id: 'entrées', label: 'Entrées', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'dépenses', label: 'Dépenses', icon: <TrendingDown className="w-5 h-5" /> },
    { id: 'grand_livre', label: 'Grand Livre', icon: <Book className="w-5 h-5" /> },
    { id: 'journal', label: 'Journal Actions', icon: <History className="w-5 h-5" /> },
  ];

  return (
    <aside className="w-72 bg-white border-r border-black/5 flex flex-col h-screen sticky top-0">
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center shadow-md">
          <ShieldCheck className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#141414]">SAS UCAB</h1>
          <p className="text-[10px] text-[#5A5A40] font-bold uppercase tracking-widest opacity-60">Finance Manager</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
              activeTab === item.id 
                ? 'bg-[#5A5A40] text-white shadow-lg shadow-[#5A5A40]/20' 
                : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
            }`}
          >
            <span className={`${activeTab === item.id ? 'text-white' : 'text-[#5A5A40]/60 group-hover:text-[#5A5A40]'}`}>
              {item.icon}
            </span>
            <span className="font-semibold text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 mt-auto border-t border-black/5">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-600 hover:bg-rose-50 transition-colors font-semibold text-sm"
        >
          <LogOut className="w-5 h-5" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

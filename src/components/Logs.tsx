import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { History, User, Activity } from 'lucide-react';

export default function Logs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/logs').then(setLogs).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[32px] shadow-sm border border-black/5 overflow-hidden">
        <div className="p-6 border-bottom border-black/5 bg-[#F5F5F0]/30 flex items-center gap-2">
          <History className="w-5 h-5 text-[#5A5A40]" />
          <h3 className="font-bold text-[#141414]">Journal des Actions</h3>
        </div>
        <div className="divide-y divide-black/5">
          {logs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-[#F5F5F0]/20 transition-colors flex items-start gap-4">
              <div className="bg-[#5A5A40]/10 p-2 rounded-xl">
                <Activity className="w-4 h-4 text-[#5A5A40]" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p className="text-sm font-medium text-[#141414]">{log.action}</p>
                  <span className="text-[10px] font-mono text-[#5A5A40]/60">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <User className="w-3 h-3 text-[#5A5A40]/50" />
                  <span className="text-xs text-[#5A5A40] italic">{log.user_name}</span>
                </div>
              </div>
            </div>
          ))}
          {logs.length === 0 && !loading && (
            <div className="p-12 text-center text-[#5A5A40] italic">
              Aucune action enregistrée.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

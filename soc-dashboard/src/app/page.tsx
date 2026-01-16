
"use client";
import { useEffect, useState } from 'react';
import SocContainer from '@/components/SocContainer';

interface SecurityEvent {
  timestamp: string;
  type: string;
  severity?: string;
  ip: string;
  username?: string;
  details?: string;
}

export default function Home() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [stats, setStats] = useState({ activeThreats: 0, networkStatus: 'OPTIMAL', failedLogins: 0 });

  // Poll for updates every 2 seconds
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/events');
        const data = await res.json();
        setEvents(data.events);

        // Calculate simple stats
        const alerts = data.events.filter((e: SecurityEvent) => e.type === 'ALERT').length;
        setStats({
          activeThreats: alerts,
          networkStatus: alerts > 0 ? 'UNDER ATTACK' : 'OPTIMAL',
          failedLogins: data.events.filter((e: SecurityEvent) => e.type === 'LOGIN_FAILURE').length
        });

      } catch (err) {
        console.error("Failed to fetch SOC data", err);
      }
    };

    fetchData(); // Initial load
    const interval = setInterval(fetchData, 2000); // Poll
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-full w-full p-6 flex flex-col space-y-6">
      <header className="flex justify-between items-center pb-4 border-b border-[var(--container-border)]" style={{ borderBottom: '1px solid #1e293b' }}>
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">SOC Operations</h2>
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <p className="text-slate-400 text-sm">Real-time Monitoring Active</p>
          </div>
        </div>
        <button
          onClick={async () => {
            if (confirm('Clear all data?')) {
              await fetch('/api/events', { method: 'DELETE' });
              window.location.reload();
            }
          }}
          className="bg-red-900/30 hover:bg-red-900/50 text-red-200 px-4 py-2 rounded border border-red-800 text-xs font-mono transition-colors"
        >
          [ RESET SYSTEM ]
        </button>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">

        {/* Left Col: Stats & Threat Map */}
        <div className="col-span-8 flex flex-col gap-6">

          {/* Top Row: Quick Stats */}
          <div className="grid grid-cols-3 gap-6 h-32">
            <SocContainer title="Active Threats">
              <div className="h-full flex items-center justify-center">
                <span className={`text-4xl font-mono ${stats.activeThreats > 0 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                  {stats.activeThreats}
                </span>
              </div>
            </SocContainer>
            <SocContainer title="Network Status">
              <div className="h-full flex items-center justify-center flex-col">
                <span className={`text-xl font-mono ${stats.networkStatus === 'OPTIMAL' ? 'text-green-400' : 'text-red-500'}`}>
                  {stats.networkStatus}
                </span>
              </div>
            </SocContainer>
            <SocContainer title="Total Logins">
              <div className="h-full flex items-center justify-center">
                <span className="text-4xl font-mono text-blue-400">{events.length}</span>
              </div>
            </SocContainer>
          </div>

          {/* Threat Map Placeholder */}
          <SocContainer title="Global Threat Map" className="flex-1">
            <div className="w-full h-full flex flex-col items-center justify-center border border-dashed border-slate-700 rounded bg-black/40">
              <p className="text-slate-500">[ THREAT MAP VISUALIZATION DISABLED ]</p>
              <div className="text-xs text-slate-600 mt-2">Simulated Node: Localhost</div>
            </div>
          </SocContainer>

        </div>

        {/* Right Col: Live Logs & Alerts */}
        <div className="col-span-4 flex flex-col gap-6">

          <SocContainer title="Recent Alerts" className="h-1/3">
            {stats.activeThreats === 0 ? (
              <div className="text-xs text-slate-500 p-2 italic">No active alerts detected.</div>
            ) : (
              <div className="flex flex-col space-y-2 p-2">
                {events.filter(e => e.type === 'ALERT').map((alert, i) => (
                  <div key={i} className="p-2 bg-red-500/10 border border-red-500/50 rounded text-xs text-red-200">
                    <strong>⚠️ {alert.details}</strong>
                    <div className="text-[10px] opacity-70">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                  </div>
                ))}
              </div>
            )}
          </SocContainer>

          <SocContainer title="Live Event Log" className="flex-1">
            <div className="flex flex-col space-y-1 font-mono text-xs p-2 overflow-auto max-h-full">
              {events.length === 0 && <div className="text-slate-500">[SYSTEM] Waiting for data stream...</div>}
              {events.map((e, i) => (
                <div key={i} className={`flex space-x-2 ${e.type === 'LOGIN_FAILURE' ? 'text-orange-400' :
                  e.type === 'LOGIN_SUCCESS' ? 'text-green-400' :
                    e.type === 'ALERT' ? 'text-red-500 font-bold' : 'text-slate-400'
                  }`}>
                  <span className="opacity-50">[{new Date(e.timestamp).toLocaleTimeString()}]</span>
                  <span>{e.type}:</span>
                  <span className="truncate">{e.ip}</span>
                </div>
              ))}
            </div>
          </SocContainer>

        </div>

      </div>
    </div>
  );
}

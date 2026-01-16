
import React from 'react';
import Link from 'next/link';

const Sidebar = () => {
    const navItems = [
        { name: 'Dashboard', path: '/', icon: '⊞' },
        { name: 'Alerts', path: '/alerts', icon: '⚠' },
        { name: 'Threat Map', path: '/map', icon: '🌐' },
        { name: 'System', path: '/system', icon: '⚙' },
        { name: 'Settings', path: '/settings', icon: '🔧' },
    ];

    return (
        <div className="w-64 h-full flex flex-col border-r border-[var(--container-border)] bg-black/20"
            style={{ borderRight: '1px solid #1e293b', background: 'rgba(0,0,0,0.2)' }}>
            <div className="p-6 border-b border-[var(--container-border)]" style={{ borderBottom: '1px solid #1e293b' }}>
                <h1 className="text-2xl font-bold tracking-tighter text-[var(--primary)] glow-text" style={{ color: '#0ea5e9' }}>
                    SOC<span className="text-[var(--foreground)]">.NET</span>
                </h1>
                <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">Security Operations</p>
            </div>

            <nav className="flex-1 py-4">
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.path}
                        className="flex items-center px-6 py-3 text-sm font-medium text-slate-400 hover:text-[var(--accent)] hover:bg-white/5 transition-colors border-l-2 border-transparent hover:border-[var(--accent)]"
                    >
                        <span className="mr-3 text-lg">{item.icon}</span>
                        {item.name}
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-[var(--container-border)]" style={{ borderTop: '1px solid #1e293b' }}>
                <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs text-green-500 font-mono">SYSTEM ONLINE</span>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;

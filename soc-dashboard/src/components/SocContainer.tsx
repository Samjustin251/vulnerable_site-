
import React from 'react';

interface SocContainerProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const SocContainer: React.FC<SocContainerProps> = ({ title, children, className = '' }) => {
  return (
    <div className={`
      flex flex-col 
      bg-[var(--container-bg)] 
      border border-[var(--container-border)] 
      rounded-md 
      shadow-lg 
      backdrop-blur-sm
      overflow-hidden
      ${className}
    `}
    style={{
      background: 'rgba(15, 23, 42, 0.6)', // Fallback/Direct
      border: '1px solid #1e293b',
    }}
    >
      {title && (
        <div className="px-4 py-2 border-b border-[var(--container-border)] bg-gray-900/50 flex items-center justify-between"
             style={{ borderBottom: '1px solid #1e293b', background: 'rgba(0,0,0,0.3)' }}>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--primary)]" style={{ color: '#0ea5e9' }}>
            {title}
          </h3>
          <div className="flex space-x-1">
             <span className="w-2 h-2 rounded-full bg-slate-700"></span>
             <span className="w-2 h-2 rounded-full bg-slate-700"></span>
          </div>
        </div>
      )}
      <div className="flex-1 p-4 overflow-auto">
        {children}
      </div>
    </div>
  );
};

export default SocContainer;

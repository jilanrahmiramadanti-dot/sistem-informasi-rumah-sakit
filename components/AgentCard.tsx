import React from 'react';
import { AgentType, AgentStatus } from '../types';

interface AgentCardProps {
  status: AgentStatus;
  isActive: boolean;
}

const AgentCard: React.FC<AgentCardProps> = ({ status, isActive }) => {
  return (
    <div 
      className={`
        relative overflow-hidden rounded-xl p-4 border transition-all duration-300
        ${isActive 
          ? 'bg-blue-50 border-blue-500 shadow-md scale-[1.02]' 
          : 'bg-white border-slate-200 opacity-70 hover:opacity-100'}
      `}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`p-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
          <span className="text-2xl">{status.icon}</span>
        </div>
        {isActive && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 animate-pulse">
            Active
          </span>
        )}
      </div>
      <h3 className={`font-semibold text-sm mb-1 ${isActive ? 'text-blue-900' : 'text-slate-700'}`}>
        {status.type}
      </h3>
      <p className="text-xs text-slate-500 line-clamp-2">
        {status.description}
      </p>
      
      {/* Decorative background element */}
      <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full blur-xl pointer-events-none"></div>
    </div>
  );
};

export default AgentCard;
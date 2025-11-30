import React from 'react';
import { MessageSquare, Eye, BarChart2, Zap } from 'lucide-react';
import { AppMode } from '../types';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setMode }) => {
  const navItems = [
    { mode: AppMode.CHAT, icon: MessageSquare, label: 'Chat' },
    { mode: AppMode.VISION, icon: Eye, label: 'Vision' },
    { mode: AppMode.ANALYTICS, icon: BarChart2, label: 'Analytics' },
  ];

  return (
    <div className="w-20 md:w-64 bg-surface border-r border-white/5 flex flex-col h-full transition-all duration-300">
      <div className="p-6 flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-gradient-to-tr from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Zap size={20} className="text-white" />
        </div>
        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 hidden md:block">
          Nexus
        </span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = currentMode === item.mode;
          return (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={22} className={`${isActive ? 'text-primary' : 'group-hover:text-white'}`} />
              <span className={`ml-3 font-medium hidden md:block ${isActive ? 'text-white' : ''}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(59,130,246,0.8)] hidden md:block" />
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="bg-gradient-to-r from-indigo-900/50 to-purple-900/50 rounded-xl p-4 hidden md:block border border-white/5">
          <p className="text-xs text-indigo-200 font-medium mb-1">Powered by</p>
          <p className="text-sm font-bold text-white">Gemini 2.5 Flash</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
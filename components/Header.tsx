
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-red-600 border-b border-red-700 shadow-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center">
            <span className="text-2xl font-black tracking-tighter text-white uppercase">LIMATCO</span>
          </div>
          <div className="h-6 w-px bg-red-400 hidden sm:block mx-2"></div>
          <span className="hidden sm:block text-xs font-medium text-red-100 tracking-wide uppercase">
            Gestión de Despachos
          </span>
        </div>
        
        <nav className="flex items-center gap-4">
          <button className="px-4 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all border border-white/20">
            Soporte TI
          </button>
        </nav>
      </div>
    </header>
  );
};

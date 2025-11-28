
import React from 'react';
import { Home, UserCircle2, CalendarCheck } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-gray-200/50 pb-safe z-40 transition-all">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto">
        <button
          onClick={() => onNavigate('feed')}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
            currentView === 'feed' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Home className={`w-6 h-6 ${currentView === 'feed' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Explorar</span>
        </button>

        <button
          onClick={() => onNavigate('active')}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
            currentView === 'active' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <CalendarCheck className={`w-6 h-6 ${currentView === 'active' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Mis Partidos</span>
        </button>

        <button
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
            currentView === 'profile' ? 'text-black' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <UserCircle2 className={`w-6 h-6 ${currentView === 'profile' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-bold">Perfil</span>
        </button>
      </div>
    </nav>
  );
};

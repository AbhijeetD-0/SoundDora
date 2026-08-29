import React from 'react';
import { useSoundora } from './SoundoraPlayerContext';
import { Home, Compass, Search, Library, Sparkles } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useSoundora();

  const navItems = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'explore' as const, label: 'Explore', icon: Compass },
    { id: 'search' as const, label: 'Search', icon: Search },
    { id: 'library' as const, label: 'Library', icon: Library },
  ];

  return (
    <div
      id="soundora-bottom-nav"
      className="fixed bottom-0 left-0 right-0 z-30 bg-[#121212]/95 backdrop-blur-xl border-t border-white/10 px-4 py-2"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-btn-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`group flex flex-col items-center justify-center py-1 px-3 transition-all ${
                isActive ? 'text-[#FF1744]' : 'text-[#9E9E9E] hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`h-5 w-5 transition-transform duration-200 ${
                    isActive ? 'scale-110' : 'group-hover:scale-105'
                  }`}
                />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[#FF1744]" />
                )}
              </div>
              <span
                className={`mt-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'font-semibold text-white' : 'text-[#9E9E9E]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

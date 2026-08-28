import React from 'react';
import { MessageSquare, Radio, Sparkles, Phone, User, Activity } from 'lucide-react';
import { LanguageCode } from '../../types/i18n';
import { translations } from '../../services/i18n';

export type MainTab = 'chats' | 'nearby' | 'social' | 'calls' | 'profile';

interface TabBarProps {
  activeTab: MainTab;
  onTabSelect: (tab: MainTab) => void;
  currentLang: LanguageCode;
  unreadCount?: number;
  nearbyDiscoveredCount?: number;
}

export const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  onTabSelect,
  currentLang,
  unreadCount = 0,
  nearbyDiscoveredCount = 0,
}) => {
  const t = translations[currentLang];

  const tabs: Array<{ id: MainTab; label: string; icon: React.ReactNode; badge?: number; pulse?: boolean }> = [
    {
      id: 'chats',
      label: t.chats,
      icon: <MessageSquare className="w-5 h-5" />,
      badge: unreadCount,
    },
    {
      id: 'nearby',
      label: t.nearby,
      icon: <Radio className="w-5 h-5" />,
      badge: nearbyDiscoveredCount,
      pulse: true,
    },
    {
      id: 'social',
      label: t.social,
      icon: <Sparkles className="w-5 h-5" />,
    },
    {
      id: 'calls',
      label: t.calls,
      icon: <Phone className="w-5 h-5" />,
    },
    {
      id: 'profile',
      label: t.profile,
      icon: <User className="w-5 h-5" />,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 pb-safe select-none">
      <div className="max-w-lg mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabSelect(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-amber-400 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                {tab.icon}
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center animate-scaleIn">
                    {tab.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] mt-1 font-medium tracking-tight">
                {tab.label}
              </span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-0.5 shadow-sm shadow-amber-400/50" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

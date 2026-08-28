import React from 'react';
import { Search, Activity, Languages, WifiOff, Globe, Radio } from 'lucide-react';
import { LanguageCode } from '../../types/i18n';
import { translations } from '../../services/i18n';
import { RouteMetrics } from '../../types/transport';

interface HeaderProps {
  currentLang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenSearch: () => void;
  onOpenDiagnostics: () => void;
  activeRoute: RouteMetrics;
  isSimulatedOffline: boolean;
  onToggleOfflineSimulation: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  onOpenSearch,
  onOpenDiagnostics,
  activeRoute,
  isSimulatedOffline,
  onToggleOfflineSimulation,
}) => {
  const t = translations[currentLang];

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-600 to-emerald-600 p-0.5 shadow-lg shadow-amber-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <span className="text-xl font-black text-amber-400 select-none">گ</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-slate-100 flex items-center gap-1.5">
                {t.appName}
                <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-slate-800 text-amber-400 border border-slate-700">
                  v1.0
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Action Controls & Smart Transport Status */}
        <div className="flex items-center gap-2">
          {/* Smart Route Status Pill */}
          <button
            onClick={onOpenDiagnostics}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              isSimulatedOffline
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
            }`}
            title="مشاهده مسیر انتقال هوشمند و عیب‌یابی"
          >
            {isSimulatedOffline ? (
              <>
                <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>حالت آفلاین / P2P</span>
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>آنلاین هوشمند</span>
                <span className="text-[10px] text-emerald-500 font-mono hidden sm:inline">
                  {activeRoute.latencyMs}ms
                </span>
              </>
            )}
          </button>

          {/* Quick Offline Simulation Toggle */}
          <button
            onClick={onToggleOfflineSimulation}
            className={`p-2 rounded-xl border transition-all ${
              isSimulatedOffline
                ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white'
            }`}
            title={isSimulatedOffline ? 'خروج از حالت آفلاین' : 'شبیه‌سازی قطع اینترنت (آزمودن P2P آفلاین)'}
          >
            <WifiOff className="w-4 h-4" />
          </button>

          {/* Global Search Button */}
          <button
            onClick={onOpenSearch}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700/70 transition-all"
            title="جستجوی جداگانه کاربران، پیام‌ها و فایل‌ها"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Developer Diagnostics Suite Button */}
          <button
            onClick={onOpenDiagnostics}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-300 hover:text-amber-400 hover:bg-slate-700/70 transition-all"
            title={t.diagnostics}
          >
            <Activity className="w-4 h-4 text-amber-400" />
          </button>

          {/* Language Switcher */}
          <div className="relative flex items-center bg-slate-800 rounded-xl p-0.5 border border-slate-700 text-xs">
            <button
              onClick={() => onLanguageChange('fa')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'fa' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              دری
            </button>
            <button
              onClick={() => onLanguageChange('ps')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'ps' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              پښتو
            </button>
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'en' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

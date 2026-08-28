import React, { useState } from 'react';
import { UserProfile } from '../../types/user';
import { LanguageCode } from '../../types/i18n';
import { translations } from '../../services/i18n';
import {
  User,
  ShieldCheck,
  QrCode,
  Languages,
  Database,
  Trash2,
  Lock,
  Phone,
  Copy,
  Check,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { storageService } from '../../services/storage';

interface ProfileViewProps {
  currentUser: UserProfile;
  currentLang: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onLogout: () => void;
  onOpenDiagnostics: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  currentLang,
  onLanguageChange,
  onLogout,
  onOpenDiagnostics,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const t = translations[currentLang];

  const handleCopy = (text: string, keyName: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleClearCache = () => {
    if (window.confirm('آیا از پاکسازی داده‌های موقت و کش محلی اطمینان دارید؟')) {
      storageService.clearCache();
      alert('حافظه موقت و کش با موفقیت پاکسازی شد.');
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-xl mx-auto">
      {/* Profile Header Card */}
      <div className="bg-gradient-to-bl from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4 text-center relative overflow-hidden">
        <div className="relative w-24 h-24 mx-auto">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.displayName}
            className="w-full h-full rounded-full object-cover border-4 border-amber-400 shadow-xl shadow-amber-500/20"
            referrerPolicy="no-referrer"
          />
          <button
            onClick={() => setShowQrModal(true)}
            className="absolute bottom-0 right-0 p-1.5 rounded-full bg-slate-950 border border-amber-400 text-amber-400 shadow-md"
            title="کد QR اختصاصی گفتگو"
          >
            <QrCode className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-100">{currentUser.displayName}</h2>
          <p className="text-xs text-slate-400 font-mono">@{currentUser.username}</p>
          <p className="text-xs text-slate-300 font-sans max-w-sm mx-auto mt-2">
            {currentUser.bio || 'کاربر رسمی پیام‌رسان گفتگو'}
          </p>
        </div>

        {/* User Identity Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {/* GFT-ID */}
          <div
            onClick={() => handleCopy(currentUser.gftId, 'gftId')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-amber-400 cursor-pointer hover:border-amber-500/40 transition-all"
            title="کلیک برای کپی شناسه یکتا"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{currentUser.gftId}</span>
            {copiedKey === 'gftId' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 opacity-60" />}
          </div>

          {/* Phone */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300">
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>{currentUser.phone}</span>
          </div>
        </div>
      </div>

      {/* Account Settings List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-4 space-y-3">
        <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider px-1">
          تنظیمات زبان و محیط کاربری
        </h3>

        {/* Language Selection */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <Languages className="w-5 h-5 text-purple-400" />
            <div>
              <p className="text-xs font-bold text-slate-200">زبان برنامه (Language)</p>
              <p className="text-[10px] text-slate-400">پشتیبانی کامل از دری، پښتو و انگلیسی</p>
            </div>
          </div>

          <div className="flex bg-slate-900 rounded-xl p-0.5 border border-slate-700 text-xs">
            <button
              onClick={() => onLanguageChange('fa')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                currentLang === 'fa' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              دری
            </button>
            <button
              onClick={() => onLanguageChange('ps')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                currentLang === 'ps' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              پښتو
            </button>
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                currentLang === 'en' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Storage & Local Database Management */}
        <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-sky-400" />
            <div>
              <p className="text-xs font-bold text-slate-200">حافظه محلی و پایگاه داده آفلاین</p>
              <p className="text-[10px] text-slate-400">پیام‌ها در حافظه دستگاه شما محفوظ هستند</p>
            </div>
          </div>

          <button
            onClick={handleClearCache}
            className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
            title="پاکسازی کش"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Developer Diagnostics Shortcut */}
        <div
          onClick={onOpenDiagnostics}
          className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-amber-500/40 cursor-pointer transition-all"
        >
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <p className="text-xs font-bold text-slate-200">پنل عیب‌یابی و پایش شبکه</p>
              <p className="text-[10px] text-slate-400">آزمودن شبیه‌ساز قطعی اینترنت و بررسی لاگ‌ها</p>
            </div>
          </div>
          <span className="text-xs text-amber-400 font-semibold">ورود →</span>
        </div>
      </div>

      {/* Security & Cryptography Card */}
      <div className="p-4 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-2 text-xs text-slate-400">
        <div className="flex items-center gap-2 text-emerald-400 font-bold">
          <Lock className="w-4 h-4" />
          <span>امنیت و رمزنگاری گفتگو</span>
        </div>
        <p className="leading-relaxed">
          تمام ارتباطات و پیام‌ها در گفتگو با پروتکل‌های مدرن رمزنگاری سرتاسری و کلیدهای رمزنگاری محلی روی دستگاه شما پردازش می‌شوند.
        </p>
      </div>

      {/* Logout Action */}
      <button
        onClick={onLogout}
        className="w-full py-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-bold text-xs flex items-center justify-center gap-2 transition-all"
      >
        <LogOut className="w-4 h-4" />
        <span>تغییر حساب یا خروج از حساب کاربری</span>
      </button>

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <h3 className="text-base font-bold text-slate-100">کد QR اختصاصی حساب گفتگو</h3>
            <p className="text-xs text-slate-400">
              این کد را برای ارتباط سریع و جفت‌سازی مستقیم P2P اسکن کنید:
            </p>

            {/* Simulated Modern QR Card */}
            <div className="p-6 rounded-3xl bg-white mx-auto w-56 h-56 flex flex-col items-center justify-center shadow-xl space-y-2">
              <div className="w-36 h-36 border-4 border-slate-950 p-2 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-950">گفتگو</span>
                <span className="text-[10px] font-mono text-slate-700">{currentUser.gftId}</span>
              </div>
            </div>

            <p className="text-xs font-mono font-bold text-amber-400">
              @{currentUser.username} • {currentUser.phone}
            </p>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

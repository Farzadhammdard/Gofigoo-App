import React, { useState } from 'react';
import { UserProfile } from '../../types/user';
import { SecurityService } from '../../services/security';
import {
  Phone,
  ShieldCheck,
  User,
  AtSign,
  ArrowLeft,
  Check,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { storageService, SEED_USERS } from '../../services/storage';

interface AuthModalProps {
  onLoginSuccess: (user: UserProfile) => void;
}

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
];

export const AuthModal: React.FC<AuthModalProps> = ({ onLoginSuccess }) => {
  const [step, setStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [phone, setPhone] = useState('+93 799 123 456');
  const [otpCode, setOtpCode] = useState('8492');
  const [displayName, setDisplayName] = useState('احمد شاه درانی');
  const [username, setUsername] = useState('ahmad_durrani');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSendOtp = () => {
    if (!phone.trim()) return;
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStep('profile');
    }, 600);
  };

  const handleCompleteProfile = () => {
    if (!displayName.trim() || !username.trim()) return;

    const newUser: UserProfile = {
      id: `usr_${Date.now()}`,
      phone: phone.trim(),
      displayName: displayName.trim(),
      username: username.trim().toLowerCase().replace('@', ''),
      gftId: SecurityService.generateUserId(),
      avatarUrl: selectedAvatar,
      publicKeyFingerprint: SecurityService.generateKeyFingerprint(),
      isOnline: true,
      lastSeen: Date.now(),
      bio: 'کاربر رسمی پیام‌رسان گفتگو در افغانستان',
    };

    storageService.setCurrentUser(newUser);
    onLoginSuccess(newUser);
  };

  const handleQuickSeedLogin = (user: UserProfile) => {
    storageService.setCurrentUser(user);
    onLoginSuccess(user);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-amber-500 via-amber-600 to-emerald-600 p-0.5 mx-auto shadow-xl shadow-amber-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
              <span className="text-2xl font-black text-amber-400">گ</span>
            </div>
          </div>
          <h2 className="text-xl font-bold text-slate-100">ورود و ثبت‌نام در گفتگو</h2>
          <p className="text-xs text-slate-400">
            پیام‌رسان اختصاصی افغانستان • آنلاین و آفلاین بدون مرز
          </p>
        </div>

        {/* Step 1: Phone Number */}
        {step === 'phone' && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                شماره تماس افغانستان (+93)
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+93 7xx xxx xxx"
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 text-left"
                />
                <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                کد تایید امنیتی به شماره شما ارسال خواهد شد.
              </p>
            </div>

            <button
              onClick={handleSendOtp}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <span>دریافت کد تایید پیامکی</span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Quick Demo Switcher */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <span className="text-[11px] text-slate-500 block text-center">
                یا ورود سریع با حساب‌های آزمایشی کابل/هرات:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SEED_USERS.slice(0, 2).map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleQuickSeedLogin(user)}
                    className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/40 text-right flex items-center gap-2 transition-all"
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="w-7 h-7 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-200 truncate">{user.displayName}</p>
                      <p className="text-[10px] text-slate-400 font-mono truncate">@{user.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: SMS Verification OTP */}
        {step === 'otp' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="text-center space-y-1">
              <p className="text-xs text-slate-300">کد تایید ارسال شده به شماره زیر را وارد کنید:</p>
              <p className="text-xs font-mono font-bold text-amber-400">{phone}</p>
            </div>

            <div>
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                maxLength={6}
                placeholder="کد ۴ یا ۶ رقمی"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 text-center text-xl font-mono font-bold text-amber-300 tracking-widest focus:outline-none focus:border-amber-500"
                autoFocus
              />
            </div>

            <button
              onClick={handleVerifyOtp}
              disabled={isVerifying}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              {isVerifying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 stroke-[3]" />}
              <span>تایید و ورود</span>
            </button>
          </div>
        )}

        {/* Step 3: Profile Setup */}
        {step === 'profile' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Avatar Selector */}
            <div className="text-center space-y-2">
              <img
                src={selectedAvatar}
                alt="Selected avatar"
                className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-amber-400 shadow-lg"
                referrerPolicy="no-referrer"
              />
              <div className="flex justify-center gap-2">
                {AVATAR_OPTIONS.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    onClick={() => setSelectedAvatar(img)}
                    className={`w-9 h-9 rounded-full object-cover cursor-pointer border-2 transition-all ${
                      selectedAvatar === img ? 'border-amber-400 scale-110' : 'border-transparent opacity-60'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                ))}
              </div>
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">نام و نام خانوادگی</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="مثال: احمد شاه"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 text-right"
              />
            </div>

            {/* Username Handle */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">نام کاربری یکتا (@username)</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ahmad_kbl"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 text-left"
              />
            </div>

            <button
              onClick={handleCompleteProfile}
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>تکمیل پروفایل و ورود به گفتگو</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

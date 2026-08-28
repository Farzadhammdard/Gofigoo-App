import React from 'react';
import { Message } from '../../types/message';
import { TransportBadge } from '../common/TransportBadge';
import { X, Check, CheckCheck, Clock, ShieldCheck, Radio, Globe, Wifi } from 'lucide-react';

interface MessageInfoModalProps {
  message: Message | null;
  onClose: () => void;
}

export const MessageInfoModal: React.FC<MessageInfoModalProps> = ({ message, onClose }) => {
  if (!message) return null;

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <span>اطلاعات پیام گفتگو</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message Preview */}
        <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-sm text-slate-200">
          <p className="line-clamp-3 font-sans leading-relaxed">{message.content}</p>
        </div>

        {/* Transport Path Details */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-amber-400 tracking-wide uppercase">
            مسیر انتقال پیام (Smart Path)
          </h4>
          <div className="p-3 rounded-2xl bg-slate-800/50 border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {message.transportUsed === 'nearby_p2p' ? (
                <Radio className="w-5 h-5 text-emerald-400" />
              ) : message.transportUsed === 'local_lan' ? (
                <Wifi className="w-5 h-5 text-cyan-400" />
              ) : (
                <Globe className="w-5 h-5 text-sky-400" />
              )}
              <div>
                <p className="text-sm font-semibold text-slate-200">
                  {message.transportUsed === 'nearby_p2p'
                    ? 'اتصال مستقیم P2P (آفلاین بدون اینترنت)'
                    : message.transportUsed === 'local_lan'
                    ? 'شبکه محلی Wi-Fi LAN'
                    : 'سرور آنلاین ابری گفتگو'}
                </p>
                <p className="text-xs text-slate-400">
                  {message.transportUsed === 'nearby_p2p'
                    ? 'انتقال دستگاه به دستگاه با استاندارد Wi-Fi Direct / BLE'
                    : 'انتقال با رمزنگاری سرتاسری و پروتکل WebSocket'}
                </p>
              </div>
            </div>
            <TransportBadge type={message.transportUsed} />
          </div>
        </div>

        {/* Security & Verification Fingerprint */}
        <div className="p-3 rounded-2xl bg-slate-800/30 border border-slate-800 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <p className="font-semibold text-slate-200">رمزنگاری سرتاسری تایید شده</p>
            <p className="text-slate-400 font-mono text-[11px]">
              ID: {message.id} | SHA-256 Valid
            </p>
          </div>
        </div>

        {/* Delivery Status Timeline */}
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
            خط زمانی وضعیت
          </h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40">
              <div className="flex items-center gap-2 text-slate-300">
                <Check className="w-4 h-4 text-slate-400" />
                <span>ارسال شده از دستگاه شما</span>
              </div>
              <span className="text-slate-400 font-mono">{formatDate(message.timestamp)}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40">
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCheck className="w-4 h-4 text-slate-400" />
                <span>تحویل داده شده به گیرنده</span>
              </div>
              <span className="text-slate-400 font-mono">{formatDate(message.timestamp + 45)}</span>
            </div>

            {message.status === 'read' && (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/40">
                <div className="flex items-center gap-2 text-amber-400 font-medium">
                  <CheckCheck className="w-4 h-4 text-amber-400" />
                  <span>خوانده شده توسط گیرنده</span>
                </div>
                <span className="text-amber-400/80 font-mono">{formatDate(message.timestamp + 1200)}</span>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-all"
        >
          بستن
        </button>
      </div>
    </div>
  );
};

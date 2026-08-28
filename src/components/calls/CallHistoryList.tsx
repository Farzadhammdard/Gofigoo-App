import React, { useState } from 'react';
import { CallLogItem } from '../../types/call';
import { UserProfile } from '../../types/user';
import { TransportBadge } from '../common/TransportBadge';
import {
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  PhoneMissed,
  Plus,
  Radio,
} from 'lucide-react';
import { callService } from '../../services/callService';
import { storageService } from '../../services/storage';

interface CallHistoryListProps {
  currentUser: UserProfile;
  callLogs: CallLogItem[];
  onRefresh: () => void;
}

export const CallHistoryList: React.FC<CallHistoryListProps> = ({
  currentUser,
  callLogs,
  onRefresh,
}) => {
  const [showStartCallModal, setShowStartCallModal] = useState(false);
  const allUsers = storageService.getAllUsers().filter((u) => u.id !== currentUser.id);

  const formatDuration = (sec: number) => {
    if (!sec || sec === 0) return 'بی‌پاسخ';
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  };

  const handleRedial = (log: CallLogItem) => {
    callService.startCall(log.peerId, log.peerName, log.peerAvatar, log.transportType);
  };

  const handleStartCallWithUser = (user: UserProfile) => {
    setShowStartCallModal(false);
    callService.startCall(user.id, user.displayName, user.avatarUrl, 'nearby_p2p');
  };

  return (
    <div className="space-y-4 pb-24 max-w-2xl mx-auto">
      {/* Top Banner & Quick Dial */}
      <div className="flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-lg">
        <div>
          <h3 className="text-sm font-bold text-slate-100">تماس‌های صوتی گفتگو</h3>
          <p className="text-xs text-slate-400">تماس شفاف P2P و آنلاین با حداقل مصرف دیتا</p>
        </div>

        <button
          onClick={() => setShowStartCallModal(true)}
          className="px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Phone className="w-4 h-4" />
          <span>تماس جدید</span>
        </button>
      </div>

      {/* Call History Stream */}
      {callLogs.length === 0 ? (
        <div className="text-center py-16 text-slate-500 space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-900 mx-auto flex items-center justify-center border border-slate-800">
            <Phone className="w-8 h-8 text-emerald-400/60" />
          </div>
          <p className="text-sm font-medium">تاریخچه تماسی ثبت نشده است.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {callLogs.map((log, index) => (
            <div
              key={`${log.id}_${index}`}
              className="flex items-center justify-between p-3.5 rounded-3xl bg-slate-900/40 border border-slate-800/80 hover:bg-slate-900/80 transition-all"
            >
              <div className="flex items-center gap-3">
                <img
                  src={log.peerAvatar}
                  alt={log.peerName}
                  className="w-11 h-11 rounded-2xl object-cover border border-slate-700"
                  referrerPolicy="no-referrer"
                />

                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-100">{log.peerName}</h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                    {log.direction === 'incoming' && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <PhoneIncoming className="w-3.5 h-3.5" /> ورودی
                      </span>
                    )}
                    {log.direction === 'outgoing' && (
                      <span className="flex items-center gap-1 text-sky-400">
                        <PhoneOutgoing className="w-3.5 h-3.5" /> خروجی
                      </span>
                    )}
                    {log.direction === 'missed' && (
                      <span className="flex items-center gap-1 text-red-400">
                        <PhoneMissed className="w-3.5 h-3.5" /> از دست رفته
                      </span>
                    )}
                    <span>•</span>
                    <span className="font-mono">{formatDuration(log.durationSeconds)}</span>
                    <span>•</span>
                    <span className="font-mono text-[10px] text-slate-500">{formatDate(log.timestamp)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <TransportBadge type={log.transportType} />
                <button
                  onClick={() => handleRedial(log)}
                  className="p-2.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all"
                  title="تماس مجدد"
                >
                  <Phone className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Start Call Modal */}
      {showStartCallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Phone className="w-5 h-5 text-emerald-400" />
                <span>برقراری تماس صوتی</span>
              </h3>
              <button
                onClick={() => setShowStartCallModal(false)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {allUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => handleStartCallWithUser(user)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-emerald-500/40 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      className="w-10 h-10 rounded-2xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-200">{user.displayName}</p>
                      <p className="text-xs text-slate-400 font-mono">@{user.username}</p>
                    </div>
                  </div>
                  <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Phone className="w-4 h-4" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

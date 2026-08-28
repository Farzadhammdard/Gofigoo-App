import React, { useState } from 'react';
import { Conversation } from '../../types/message';
import { UserProfile } from '../../types/user';
import { TransportBadge } from '../common/TransportBadge';
import { GroupManagerModal } from './GroupManagerModal';
import {
  MessageSquarePlus,
  Users,
  Pin,
  Radio,
  Clock,
  Sparkles,
  Check,
  CheckCheck,
  ShieldCheck,
} from 'lucide-react';
import { storageService } from '../../services/storage';

interface ChatListProps {
  conversations: Conversation[];
  currentUser: UserProfile;
  onSelectConversation: (conversation: Conversation) => void;
  onRefresh: () => void;
}

export const ChatList: React.FC<ChatListProps> = ({
  conversations,
  currentUser,
  onSelectConversation,
  onRefresh,
}) => {
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showNewDirectModal, setShowNewDirectModal] = useState(false);

  const formatTime = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  };

  const handleStartDirectChat = (user: UserProfile) => {
    const existing = conversations.find(
      (c) => c.type === 'direct' && c.participantIds.includes(user.id)
    );

    if (existing) {
      onSelectConversation(existing);
    } else {
      const newConv: Conversation = {
        id: `conv_direct_${currentUser.id}_${user.id}`,
        type: 'direct',
        participantIds: [currentUser.id, user.id],
        participantNames: {
          [currentUser.id]: currentUser.displayName,
          [user.id]: user.displayName,
        },
        participantAvatars: {
          [currentUser.id]: currentUser.avatarUrl,
          [user.id]: user.avatarUrl,
        },
        title: user.displayName,
        avatarUrl: user.avatarUrl,
        unreadCount: 0,
        updatedAt: Date.now(),
        preferredTransport: 'nearby_p2p',
        activeRoute: 'nearby_p2p',
      };
      storageService.saveConversation(newConv);
      onRefresh();
      onSelectConversation(newConv);
    }
    setShowNewDirectModal(false);
  };

  const allAvailableUsers = storageService.getAllUsers().filter((u) => u.id !== currentUser.id);

  return (
    <div className="space-y-4 pb-20">
      {/* Quick Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setShowNewDirectModal(true)}
          className="flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all active:scale-98"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>گفتگوی جدید</span>
        </button>

        <button
          onClick={() => setShowGroupModal(true)}
          className="flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition-all active:scale-98"
        >
          <Users className="w-4 h-4 text-amber-400" />
          <span>ایجاد گروه گفتگو</span>
        </button>
      </div>

      {/* Conversations Stream */}
      {conversations.length === 0 ? (
        <div className="text-center py-16 text-slate-500 space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-900 mx-auto flex items-center justify-center border border-slate-800">
            <Radio className="w-8 h-8 text-amber-400/60" />
          </div>
          <p className="text-sm font-medium">هیچ گفتگویی یافت نشد.</p>
          <p className="text-xs text-slate-400">
            روی «گفتگوی جدید» کلیک کنید یا به بخش «اطراف من» برای اتصال P2P بروید.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => {
            const hasUnread = (conv.unreadCount || 0) > 0;
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv)}
                className={`flex items-center justify-between p-3.5 rounded-3xl border transition-all cursor-pointer select-none active:scale-[0.99] ${
                  hasUnread
                    ? 'bg-slate-900/90 border-amber-500/30 hover:border-amber-500/50 shadow-md'
                    : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="relative shrink-0">
                    <img
                      src={conv.avatarUrl}
                      alt={conv.title}
                      className="w-12 h-12 rounded-2xl object-cover border border-slate-700"
                      referrerPolicy="no-referrer"
                    />
                    {conv.isPinned && (
                      <span className="absolute -top-1 -right-1 p-0.5 bg-amber-500 text-slate-950 rounded-full shadow-xs">
                        <Pin className="w-2.5 h-2.5 fill-current" />
                      </span>
                    )}
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
                  </div>

                  <div className="overflow-hidden text-right">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-100 truncate">
                        {conv.title}
                      </h3>
                      {conv.type === 'group' && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-slate-800 text-slate-400">
                          گروه
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-xs mt-0.5 font-sans">
                      {conv.lastMessage?.type === 'voice'
                        ? '🎤 پیام صوتی'
                        : conv.lastMessage?.type === 'image'
                        ? '📷 تصویر'
                        : conv.lastMessage?.type === 'file'
                        ? '📄 فایل'
                        : conv.lastMessage?.content || 'گفتگوی امن آماده ارسال پیام'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="text-[10px] text-slate-400 font-mono">
                    {conv.lastMessage ? formatTime(conv.lastMessage.timestamp) : ''}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <TransportBadge type={conv.activeRoute || 'nearby_p2p'} />

                    {hasUnread && (
                      <span className="min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black flex items-center justify-center shadow-md shadow-amber-500/30 animate-scaleIn">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Direct Chat Modal */}
      {showNewDirectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-amber-400" />
                <span>شروع گفتگوی جدید</span>
              </h3>
              <button
                onClick={() => setShowNewDirectModal(false)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400">
              یک مخاطب را برای آغاز گفتگوی امن و بدون مرز انتخاب کنید:
            </p>

            <div className="max-h-64 overflow-y-auto space-y-2">
              {allAvailableUsers.map((user) => (
                <div
                  key={user.id}
                  onClick={() => handleStartDirectChat(user)}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 cursor-pointer transition-all"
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
                      <p className="text-xs text-slate-400 font-mono">@{user.username} • {user.phone}</p>
                    </div>
                  </div>
                  <span className="text-xs text-amber-400 font-medium">گفتگو</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Group Creation Modal */}
      {showGroupModal && (
        <GroupManagerModal
          currentUser={currentUser}
          onClose={() => setShowGroupModal(false)}
          onGroupCreated={(newGroup) => {
            onRefresh();
            onSelectConversation(newGroup);
          }}
        />
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { UserProfile } from '../../types/user';
import { Conversation, Message } from '../../types/message';
import { SocialPost } from '../../types/social';
import {
  Search,
  AtSign,
  Phone,
  ShieldCheck,
  MessageSquare,
  FileText,
  Sparkles,
  X,
  Radio,
} from 'lucide-react';
import { storageService } from '../../services/storage';

interface GlobalSearchModalProps {
  onClose: () => void;
  onSelectUser: (user: UserProfile) => void;
  onSelectConversation: (conversationId: string) => void;
}

type SearchTab = 'username' | 'phone' | 'gft_id' | 'messages' | 'files' | 'posts';

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  onClose,
  onSelectUser,
  onSelectConversation,
}) => {
  const [activeTab, setActiveTab] = useState<SearchTab>('username');
  const [query, setQuery] = useState('');

  const allUsers = storageService.getAllUsers();
  const allConversations = storageService.getConversations();
  const allPosts = storageService.getSocialPosts();

  // Tabbed Search Result Filter
  const filterResults = () => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    if (activeTab === 'username') {
      return allUsers.filter(
        (u) =>
          u.username.toLowerCase().includes(q.replace('@', '')) ||
          u.displayName.toLowerCase().includes(q)
      );
    }

    if (activeTab === 'phone') {
      return allUsers.filter((u) => u.phone.includes(q));
    }

    if (activeTab === 'gft_id') {
      return allUsers.filter((u) => u.gftId.toLowerCase().includes(q.toLowerCase()));
    }

    if (activeTab === 'posts') {
      return allPosts.filter(
        (p) =>
          p.caption.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.locationName?.toLowerCase().includes(q)
      );
    }

    if (activeTab === 'files') {
      const matchedFiles: Message[] = [];
      allConversations.forEach((c) => {
        const msgs = storageService.getMessages(c.id);
        msgs.forEach((m) => {
          if (m.type === 'file' || m.type === 'image') {
            if (m.fileMeta?.fileName.toLowerCase().includes(q) || m.content.toLowerCase().includes(q)) {
              matchedFiles.push(m);
            }
          }
        });
      });
      return matchedFiles;
    }

    // Default 'messages'
    const matchedMessages: Array<{ message: Message; conversationTitle: string }> = [];
    allConversations.forEach((c) => {
      const msgs = storageService.getMessages(c.id);
      msgs.forEach((m) => {
        if (m.type === 'text' && m.content.toLowerCase().includes(q)) {
          matchedMessages.push({ message: m, conversationTitle: c.title });
        }
      });
    });
    return matchedMessages;
  };

  const results = filterResults();

  const tabs: Array<{ id: SearchTab; label: string; icon: React.ReactNode; placeholder: string }> = [
    {
      id: 'username',
      label: 'نام کاربری (@)',
      icon: <AtSign className="w-3.5 h-3.5" />,
      placeholder: 'جستجوی نام کاربری مثل @ahmad...',
    },
    {
      id: 'phone',
      label: 'شماره تماس',
      icon: <Phone className="w-3.5 h-3.5" />,
      placeholder: 'شماره مثل +93799...',
    },
    {
      id: 'gft_id',
      label: 'شناسه GFT-ID',
      icon: <ShieldCheck className="w-3.5 h-3.5" />,
      placeholder: 'شناسه یکتای GFT-849201...',
    },
    {
      id: 'messages',
      label: 'متن پیام‌ها',
      icon: <MessageSquare className="w-3.5 h-3.5" />,
      placeholder: 'جستجوی کلمه در پیام‌ها...',
    },
    {
      id: 'files',
      label: 'فایل‌ها و اسناد',
      icon: <FileText className="w-3.5 h-3.5" />,
      placeholder: 'نام فایل یا سند...',
    },
    {
      id: 'posts',
      label: 'پست‌های جامعه',
      icon: <Sparkles className="w-3.5 h-3.5" />,
      placeholder: 'جستجو در پست‌ها و مکان‌ها...',
    },
  ];

  const currentTabConfig = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header & Close */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-slate-100">
              جستجوی تفکیک‌شده گفتگو
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Separated Search Categories Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setQuery('');
              }}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={currentTabConfig.placeholder}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl pr-10 pl-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500/50 text-right font-sans"
            autoFocus
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
        </div>

        {/* Results Stream */}
        <div className="space-y-2 min-h-48 max-h-72 overflow-y-auto">
          {!query.trim() ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              عبارت مورد نظر خود را در فیلد بالا تایپ کنید.
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              نتیجه‌ای برای این جستجو یافت نشد.
            </div>
          ) : (
            results.map((item: any, idx: number) => {
              if (activeTab === 'username' || activeTab === 'phone' || activeTab === 'gft_id') {
                const user = item as UserProfile;
                return (
                  <div
                    key={user.id}
                    onClick={() => {
                      onSelectUser(user);
                      onClose();
                    }}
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
                        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mt-0.5">
                          <span>@{user.username}</span>
                          <span>•</span>
                          <span>{user.gftId}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-amber-400 font-medium">شروع گفتگو →</span>
                  </div>
                );
              }

              if (activeTab === 'posts') {
                const post = item as SocialPost;
                return (
                  <div
                    key={post.id}
                    className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex gap-3 text-right"
                  >
                    <img
                      src={post.mediaUrl}
                      alt={post.caption}
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-200">{post.authorName}</p>
                      <p className="text-xs text-slate-300 line-clamp-2 mt-0.5">{post.caption}</p>
                    </div>
                  </div>
                );
              }

              // Messages
              return (
                <div
                  key={idx}
                  onClick={() => {
                    if (item.message?.conversationId) {
                      onSelectConversation(item.message.conversationId);
                      onClose();
                    }
                  }}
                  className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 cursor-pointer transition-all text-right"
                >
                  <p className="text-[11px] font-bold text-amber-400 mb-0.5">
                    {item.conversationTitle || 'گفتگو'}
                  </p>
                  <p className="text-xs text-slate-200 line-clamp-2 font-sans">
                    {item.message?.content || item.content}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

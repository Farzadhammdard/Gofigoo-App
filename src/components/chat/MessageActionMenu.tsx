import React, { useState } from 'react';
import { Message } from '../../types/message';
import {
  Reply,
  Forward,
  Copy,
  Edit3,
  Trash2,
  Languages,
  Sparkles,
  Share2,
  Star,
  Pin,
  Info,
  X,
  Check,
} from 'lucide-react';
import { AIService } from '../../services/aiService';

interface MessageActionMenuProps {
  message: Message | null;
  isMyMessage: boolean;
  onClose: () => void;
  onReply: (message: Message) => void;
  onForward: (message: Message) => void;
  onCopy: (text: string) => void;
  onEdit: (message: Message) => void;
  onDelete: (messageId: string, forEveryone: boolean) => void;
  onReact: (messageId: string, emoji: string) => void;
  onToggleStar: (messageId: string) => void;
  onTogglePin: (messageId: string) => void;
  onTranslate: (messageId: string, targetLang: string) => void;
  onOpenInfo: (message: Message) => void;
  onApplyAIEdit: (messageId: string, newText: string) => void;
}

const QUICK_EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🤲', '🇦🇫', '🔥'];

export const MessageActionMenu: React.FC<MessageActionMenuProps> = ({
  message,
  isMyMessage,
  onClose,
  onReply,
  onForward,
  onCopy,
  onEdit,
  onDelete,
  onReact,
  onToggleStar,
  onTogglePin,
  onTranslate,
  onOpenInfo,
  onApplyAIEdit,
}) => {
  if (!message) return null;

  const [aiLoading, setAiLoading] = useState(false);
  const [showTranslateSelect, setShowTranslateSelect] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleAIAction = async (action: 'summarize' | 'rewrite_professional' | 'rewrite_friendly' | 'rewrite_concise') => {
    setAiLoading(true);
    try {
      const result = await AIService.processText(action, message.content);
      if (result) {
        onApplyAIEdit(message.id, result);
        onClose();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleTranslateSelect = (lang: string) => {
    onTranslate(message.id, lang);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Quick Reaction Bar */}
        <div className="flex items-center justify-between bg-slate-950/70 p-2.5 rounded-2xl border border-slate-800/80">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                onReact(message.id, emoji);
                onClose();
              }}
              className="text-xl p-1.5 hover:scale-125 transition-transform active:scale-95"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Action Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs font-medium text-slate-200">
          {/* Reply */}
          <button
            onClick={() => {
              onReply(message);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Reply className="w-4 h-4 text-amber-400" />
            <span>پاسخ (Reply)</span>
          </button>

          {/* Forward */}
          <button
            onClick={() => {
              onForward(message);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Forward className="w-4 h-4 text-emerald-400" />
            <span>هدایت پیام (Forward)</span>
          </button>

          {/* Copy Text */}
          <button
            onClick={() => {
              onCopy(message.content);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Copy className="w-4 h-4 text-sky-400" />
            <span>کپی متن (Copy)</span>
          </button>

          {/* Translate */}
          <button
            onClick={() => setShowTranslateSelect(!showTranslateSelect)}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Languages className="w-4 h-4 text-purple-400" />
            <span>ترجمه هوشمند</span>
          </button>

          {/* Star / Unstar */}
          <button
            onClick={() => {
              onToggleStar(message.id);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Star className={`w-4 h-4 ${message.isStarred ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
            <span>{message.isStarred ? 'حذف ستاره' : 'نشانه‌گذاری ستاره'}</span>
          </button>

          {/* Pin / Unpin */}
          <button
            onClick={() => {
              onTogglePin(message.id);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Pin className={`w-4 h-4 ${message.isPinned ? 'text-amber-400 fill-amber-400' : 'text-slate-400'}`} />
            <span>{message.isPinned ? 'برداشتن سنجاق' : 'سنجاق به بالای چت'}</span>
          </button>

          {/* Message Info */}
          <button
            onClick={() => {
              onOpenInfo(message);
              onClose();
            }}
            className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
          >
            <Info className="w-4 h-4 text-cyan-400" />
            <span>اطلاعات و مسیر پیام</span>
          </button>

          {/* Edit (if sender) */}
          {isMyMessage && (
            <button
              onClick={() => {
                onEdit(message);
                onClose();
              }}
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/50 transition-all text-right"
            >
              <Edit3 className="w-4 h-4 text-amber-400" />
              <span>ویرایش پیام</span>
            </button>
          )}
        </div>

        {/* Translation Language Selector */}
        {showTranslateSelect && (
          <div className="p-3 bg-slate-950/80 rounded-2xl border border-purple-500/30 space-y-2 text-xs">
            <p className="font-semibold text-purple-400">انتخاب زبان مقصد برای ترجمه:</p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => handleTranslateSelect('Persian / Dari (دری / فارسی)')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-right"
              >
                دری / فارسی
              </button>
              <button
                onClick={() => handleTranslateSelect('Pashto (پښتو)')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-right"
              >
                پښتو
              </button>
              <button
                onClick={() => handleTranslateSelect('English')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-right"
              >
                English
              </button>
              <button
                onClick={() => handleTranslateSelect('Arabic (العربية)')}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-right"
              >
                العربية
              </button>
            </div>
          </div>
        )}

        {/* AI Message Assistant */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 to-purple-500/10 border border-amber-500/20 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>دستیار هوش مصنوعی گفتگو (AI Engine)</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              disabled={aiLoading}
              onClick={() => handleAIAction('rewrite_professional')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-right transition-all"
            >
              💼 رسمی و محترمانه
            </button>
            <button
              disabled={aiLoading}
              onClick={() => handleAIAction('rewrite_friendly')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-right transition-all"
            >
              🌸 صمیمی و دوستانه
            </button>
            <button
              disabled={aiLoading}
              onClick={() => handleAIAction('rewrite_concise')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-right transition-all"
            >
              ⚡ خلاصه و کوتاه
            </button>
            <button
              disabled={aiLoading}
              onClick={() => handleAIAction('summarize')}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-right transition-all"
            >
              📝 استخراج نکات کلیدی
            </button>
          </div>
          {aiLoading && (
            <p className="text-[11px] text-amber-300 text-center animate-pulse">
              در حال پردازش هوشمند...
            </p>
          )}
        </div>

        {/* Delete Message Options */}
        {showDeleteConfirm ? (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-2xl space-y-2 text-xs">
            <p className="text-red-400 font-semibold text-center">آیا از حذف این پیام اطمینان دارید؟</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onDelete(message.id, true);
                  onClose();
                }}
                className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium"
              >
                حذف برای همه
              </button>
              <button
                onClick={() => {
                  onDelete(message.id, false);
                  onClose();
                }}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl"
              >
                حذف برای من
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="w-full flex items-center justify-center gap-2 p-2.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>حذف پیام</span>
          </button>
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold transition-all"
        >
          بستن منو
        </button>
      </div>
    </div>
  );
};

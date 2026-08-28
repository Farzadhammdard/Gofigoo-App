import React, { useState, useEffect, useRef } from 'react';
import { Conversation, Message } from '../../types/message';
import { UserProfile } from '../../types/user';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { MessageActionMenu } from './MessageActionMenu';
import { MessageInfoModal } from './MessageInfoModal';
import { TransportBadge } from '../common/TransportBadge';
import {
  ArrowRight,
  Phone,
  MoreVertical,
  Radio,
  Globe,
  Wifi,
  Pin,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { smartRouter } from '../../services/transport/SmartRouter';
import { storageService } from '../../services/storage';
import { AIService } from '../../services/aiService';
import { callService } from '../../services/callService';

interface ChatRoomProps {
  conversation: Conversation;
  currentUser: UserProfile;
  onBack: () => void;
}

export const ChatRoom: React.FC<ChatRoomProps> = ({
  conversation,
  currentUser,
  onBack,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeActionMessage, setActiveActionMessage] = useState<Message | null>(null);
  const [activeInfoMessage, setActiveInfoMessage] = useState<Message | null>(null);
  const [replyingMessage, setReplyingMessage] = useState<{ id: string; senderName: string; textSnippet: string } | null>(null);
  const [activeRoute, setActiveRoute] = useState(smartRouter.getBestRouteForRecipient(conversation.participantIds[0] || ''));
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [isSearchingInChat, setIsSearchingInChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load Messages from Storage
  const loadMessages = () => {
    const list = storageService.getMessages(conversation.id);
    setMessages(list);
  };

  useEffect(() => {
    loadMessages();

    // Subscribe to incoming messages & route changes
    const unsub = smartRouter.subscribe((event) => {
      if (event.type === 'message_received' && event.data.conversationId === conversation.id) {
        loadMessages();
      } else if (event.type === 'delivery_ack') {
        loadMessages();
      } else if (event.type === 'route_changed') {
        setActiveRoute(smartRouter.getBestRouteForRecipient(conversation.participantIds[0] || ''));
      }
    });

    return () => unsub();
  }, [conversation.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Handle Send Message
  const handleSendMessage = async (content: string, type: Message['type'] = 'text', extra: any = {}) => {
    const recipientId = conversation.type === 'direct'
      ? conversation.participantIds.find((id) => id !== currentUser.id) || ''
      : '';

    const newMsg: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      conversationId: conversation.id,
      senderId: currentUser.id,
      senderName: currentUser.displayName,
      recipientId: conversation.type === 'direct' ? recipientId : undefined,
      groupId: conversation.type === 'group' ? conversation.id : undefined,
      type,
      content,
      timestamp: Date.now(),
      status: 'sending',
      transportUsed: activeRoute.selectedTransport,
      isEncrypted: true,
      replyTo: replyingMessage
        ? {
            id: replyingMessage.id,
            senderName: replyingMessage.senderName,
            textSnippet: replyingMessage.textSnippet,
            type: 'text',
          }
        : undefined,
      ...extra,
    };

    // Optimistic Save
    storageService.saveMessage(newMsg);
    loadMessages();
    setReplyingMessage(null);

    // Route and send via SmartRouter
    await smartRouter.routeAndSend(recipientId || conversation.id, newMsg);
    loadMessages();
  };

  // Message Actions Handlers
  const handleReply = (msg: Message) => {
    setReplyingMessage({
      id: msg.id,
      senderName: msg.senderName,
      textSnippet: msg.type === 'voice' ? '[پیام صوتی]' : msg.content.slice(0, 50),
    });
  };

  const handleForward = (msg: Message) => {
    // Instant forward copy
    handleSendMessage(`[هدایت شده]: ${msg.content}`, msg.type, {
      fileMeta: msg.fileMeta,
      voiceMeta: msg.voiceMeta,
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
  };

  const handleEdit = (msg: Message) => {
    const newText = window.prompt('متن جدید پیام را وارد کنید:', msg.content);
    if (newText && newText !== msg.content) {
      msg.content = newText;
      msg.isEdited = true;
      msg.editedAt = Date.now();
      storageService.saveMessage(msg);
      loadMessages();
    }
  };

  const handleDelete = (messageId: string, forEveryone: boolean) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    if (forEveryone) {
      msg.isDeletedForEveryone = true;
      storageService.saveMessage(msg);
    } else {
      const filtered = messages.filter((m) => m.id !== messageId);
      setMessages(filtered);
    }
    loadMessages();
  };

  const handleReact = (messageId: string, emoji: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.reactions = msg.reactions || {};
    const users = msg.reactions[emoji] || [];
    if (users.includes(currentUser.id)) {
      msg.reactions[emoji] = users.filter((u) => u !== currentUser.id);
      if (msg.reactions[emoji].length === 0) delete msg.reactions[emoji];
    } else {
      msg.reactions[emoji] = [...users, currentUser.id];
    }
    storageService.saveMessage(msg);
    loadMessages();
  };

  const handleToggleStar = (messageId: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.isStarred = !msg.isStarred;
    storageService.saveMessage(msg);
    loadMessages();
  };

  const handleTogglePin = (messageId: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.isPinned = !msg.isPinned;
    storageService.saveMessage(msg);
    loadMessages();
  };

  const handleTranslate = async (messageId: string, targetLang: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;

    const translated = await AIService.translate(msg.content, targetLang);
    msg.translation = {
      targetLanguage: targetLang,
      translatedText: translated,
      isShowingTranslation: true,
    };
    storageService.saveMessage(msg);
    loadMessages();
  };

  const handleToggleTranslation = (messageId: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (msg && msg.translation) {
      msg.translation.isShowingTranslation = !msg.translation.isShowingTranslation;
      storageService.saveMessage(msg);
      loadMessages();
    }
  };

  const handleApplyAIEdit = (messageId: string, newText: string) => {
    const msg = messages.find((m) => m.id === messageId);
    if (msg) {
      msg.content = newText;
      msg.isEdited = true;
      storageService.saveMessage(msg);
      loadMessages();
    }
  };

  const handleStartVoiceCall = () => {
    const peerId = conversation.participantIds.find((id) => id !== currentUser.id) || conversation.id;
    callService.startCall(peerId, conversation.title, conversation.avatarUrl, activeRoute.selectedTransport);
  };

  const pinnedMessage = messages.find((m) => m.isPinned);
  const displayMessages = chatSearchQuery.trim()
    ? messages.filter((m) => m.content.toLowerCase().includes(chatSearchQuery.toLowerCase()))
    : messages;

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-950 text-slate-100 max-w-2xl mx-auto border-x border-slate-800 shadow-2xl relative">
      {/* Top Conversation Header */}
      <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-3 py-2.5 flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <button
            onClick={onBack}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all"
            title="بازگشت به لیست گفتگوها"
          >
            <ArrowRight className="w-5 h-5" />
          </button>

          <img
            src={conversation.avatarUrl}
            alt={conversation.title}
            className="w-10 h-10 rounded-2xl object-cover border border-slate-700/80"
            referrerPolicy="no-referrer"
          />

          <div className="overflow-hidden text-right">
            <h2 className="text-sm font-bold text-slate-100 truncate">{conversation.title}</h2>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>{conversation.type === 'group' ? `${conversation.participantIds.length} عضو` : 'آنلاین در گفتگو'}</span>
              <span className="opacity-50">•</span>
              <TransportBadge type={activeRoute.selectedTransport} latencyMs={activeRoute.latencyMs} />
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsSearchingInChat(!isSearchingInChat)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            title="جستجو در این گفتگو"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={handleStartVoiceCall}
            className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all"
            title="تماس صوتی مستقیم با مسیر هوشمند"
          >
            <Phone className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* In-Chat Search Bar */}
      {isSearchingInChat && (
        <div className="p-2 bg-slate-900 border-b border-slate-800 flex items-center gap-2">
          <input
            type="text"
            value={chatSearchQuery}
            onChange={(e) => setChatSearchQuery(e.target.value)}
            placeholder="جستجوی متن پیام در این گفتگو..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 text-right"
            autoFocus
          />
          <button
            onClick={() => {
              setChatSearchQuery('');
              setIsSearchingInChat(false);
            }}
            className="text-xs text-slate-400 hover:text-white"
          >
            لغو
          </button>
        </div>
      )}

      {/* Smart Communication Path Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800/80 px-3 py-1.5 flex items-center justify-between text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>مسیر هوشمند:</span>
          <span className="font-bold text-amber-400">
            {activeRoute.selectedTransport === 'nearby_p2p'
              ? 'اتصال مستقیم Nearby P2P (بدون اینترنت)'
              : activeRoute.selectedTransport === 'local_lan'
              ? 'شبکه Wi-Fi محلی'
              : 'سرور آنلاین ابری گفتگو'}
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          تاخیر: {activeRoute.latencyMs}ms | امن E2E
        </span>
      </div>

      {/* Pinned Message Banner */}
      {pinnedMessage && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-3 py-1.5 flex items-center justify-between text-xs text-amber-300">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <Pin className="w-3.5 h-3.5 fill-current shrink-0" />
            <span className="font-bold">پیام سنجاق شده:</span>
            <span className="truncate opacity-90">{pinnedMessage.content}</span>
          </div>
          <button
            onClick={() => handleTogglePin(pinnedMessage.id)}
            className="text-[10px] underline shrink-0"
          >
            برداشتن
          </button>
        </div>
      )}

      {/* Message Stream Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {displayMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-900 flex items-center justify-center border border-slate-800">
              <Radio className="w-8 h-8 text-amber-400/60 animate-pulse" />
            </div>
            <p className="text-xs">
              پیامی در این گفتگو ثبت نشده است.<br />
              اولین پیام را ارسال کنید تا با مسیر هوشمند منتقل شود.
            </p>
          </div>
        ) : (
          displayMessages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isMyMessage={msg.senderId === currentUser.id}
              onOpenActions={(m) => setActiveActionMessage(m)}
              onToggleTranslation={handleToggleTranslation}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Bar */}
      <MessageInput
        onSendMessage={handleSendMessage}
        replyingMessage={replyingMessage}
        onCancelReply={() => setReplyingMessage(null)}
      />

      {/* Contextual Action Menu Modal */}
      {activeActionMessage && (
        <MessageActionMenu
          message={activeActionMessage}
          isMyMessage={activeActionMessage.senderId === currentUser.id}
          onClose={() => setActiveActionMessage(null)}
          onReply={handleReply}
          onForward={handleForward}
          onCopy={handleCopy}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onReact={handleReact}
          onToggleStar={handleToggleStar}
          onTogglePin={handleTogglePin}
          onTranslate={handleTranslate}
          onOpenInfo={(m) => setActiveInfoMessage(m)}
          onApplyAIEdit={handleApplyAIEdit}
        />
      )}

      {/* Message Info Modal */}
      {activeInfoMessage && (
        <MessageInfoModal
          message={activeInfoMessage}
          onClose={() => setActiveInfoMessage(null)}
        />
      )}
    </div>
  );
};

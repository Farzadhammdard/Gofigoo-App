import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../../types/message';
import { TransportBadge } from '../common/TransportBadge';
import {
  Check,
  CheckCheck,
  Clock,
  Play,
  Pause,
  FileText,
  Download,
  Star,
  Pin,
  Languages,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AudioService } from '../../services/audioService';

interface MessageBubbleProps {
  message: Message;
  isMyMessage: boolean;
  onOpenActions: (message: Message) => void;
  onReplyClick?: (replyId: string) => void;
  onToggleTranslation: (messageId: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isMyMessage,
  onOpenActions,
  onReplyClick,
  onToggleTranslation,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.5 | 2>(1);
  const [audioProgress, setAudioProgress] = useState(0);
  const [showVoiceTranscript, setShowVoiceTranscript] = useState(true);
  const pressTimer = useRef<any>(null);

  // Audio Playback Simulation & Waveform Animation
  useEffect(() => {
    let interval: any = null;
    if (isPlayingAudio) {
      interval = setInterval(() => {
        setAudioProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 5 * playbackSpeed;
        });
      }, 200);
    } else {
      setAudioProgress(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlayingAudio, playbackSpeed]);

  const toggleAudioPlay = () => {
    if (!isPlayingAudio) {
      AudioService.playTone(550, 100);
    }
    setIsPlayingAudio(!isPlayingAudio);
  };

  const cyclePlaybackSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playbackSpeed === 1) setPlaybackSpeed(1.5);
    else if (playbackSpeed === 1.5) setPlaybackSpeed(2);
    else setPlaybackSpeed(1);
  };

  // Long-press detection for touch / mouse
  const handleTouchStart = () => {
    pressTimer.current = setTimeout(() => {
      onOpenActions(message);
    }, 500);
  };

  const handleTouchEnd = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
  };

  const formatTime = (ts: number) => {
    return new Intl.DateTimeFormat('fa-AF', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  };

  if (message.isDeletedForEveryone) {
    return (
      <div className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'} my-1`}>
        <div className="px-4 py-2 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs italic text-slate-500">
          این پیام برای همه حذف شده است.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`group relative flex flex-col ${isMyMessage ? 'items-end' : 'items-start'} my-1.5 select-none`}
      onContextMenu={(e) => {
        e.preventDefault();
        onOpenActions(message);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
    >
      <div
        className={`relative max-w-[85%] sm:max-w-md rounded-3xl p-3.5 shadow-md transition-all ${
          isMyMessage
            ? 'bg-gradient-to-bl from-amber-600 to-amber-700 text-slate-950 rounded-br-xs'
            : 'bg-slate-800 text-slate-100 rounded-bl-xs border border-slate-700/60'
        }`}
      >
        {/* Pinned / Starred Ribbon */}
        {(message.isPinned || message.isStarred) && (
          <div className="flex items-center gap-1.5 mb-1.5 pb-1 border-b border-black/10 dark:border-white/10 text-[10px] font-semibold opacity-90">
            {message.isPinned && (
              <span className="flex items-center gap-1 text-slate-900 dark:text-amber-300">
                <Pin className="w-3 h-3 fill-current" /> سنجاق شده
              </span>
            )}
            {message.isStarred && (
              <span className="flex items-center gap-1 text-slate-900 dark:text-amber-300">
                <Star className="w-3 h-3 fill-current" /> نشانه‌گذاری شده
              </span>
            )}
          </div>
        )}

        {/* Sender Name in Groups */}
        {!isMyMessage && message.groupId && (
          <p className="text-[11px] font-bold text-amber-400 mb-1">
            {message.senderName}
          </p>
        )}

        {/* Reply Preview */}
        {message.replyTo && (
          <div
            onClick={() => onReplyClick && onReplyClick(message.replyTo!.id)}
            className={`mb-2 p-2 rounded-xl text-xs border-r-4 cursor-pointer transition-colors ${
              isMyMessage
                ? 'bg-amber-800/30 border-amber-950 text-slate-900'
                : 'bg-slate-900/60 border-amber-400 text-slate-300'
            }`}
          >
            <p className="font-bold text-[11px]">{message.replyTo.senderName}</p>
            <p className="line-clamp-1 opacity-80">{message.replyTo.textSnippet}</p>
          </div>
        )}

        {/* Content: Text */}
        {message.type === 'text' && (
          <p className="text-sm font-sans leading-relaxed whitespace-pre-wrap select-text">
            {message.content}
          </p>
        )}

        {/* Content: Voice Note with Waveform */}
        {message.type === 'voice' && message.voiceMeta && (
          <div className="space-y-2 py-1">
            <div className="flex items-center gap-3">
              {/* Play / Pause button */}
              <button
                onClick={toggleAudioPlay}
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-90 ${
                  isMyMessage ? 'bg-slate-950 text-amber-400' : 'bg-amber-500 text-slate-950'
                }`}
              >
                {isPlayingAudio ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              {/* Dynamic Waveform Visualizer */}
              <div className="flex-1 flex items-center gap-1 h-8">
                {message.voiceMeta.waveform.map((amp, idx) => {
                  const barProgress = (idx / message.voiceMeta!.waveform.length) * 100;
                  const isPassed = isPlayingAudio && audioProgress >= barProgress;
                  return (
                    <div
                      key={idx}
                      className={`flex-1 rounded-full transition-all duration-150 ${
                        isPassed
                          ? isMyMessage ? 'bg-slate-950' : 'bg-amber-400'
                          : isMyMessage ? 'bg-amber-900/40' : 'bg-slate-600'
                      }`}
                      style={{
                        height: `${Math.max(15, (amp / 100) * 100)}%`,
                      }}
                    />
                  );
                })}
              </div>

              {/* Playback Speed Switcher */}
              <button
                onClick={cyclePlaybackSpeed}
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-lg border ${
                  isMyMessage
                    ? 'border-slate-950/40 text-slate-950'
                    : 'border-slate-600 text-slate-300'
                }`}
              >
                {playbackSpeed}x
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] opacity-80 font-mono">
              <span>{message.voiceMeta.durationSeconds} ثانیه</span>
              {message.voiceMeta.transcriptText && (
                <button
                  onClick={() => setShowVoiceTranscript(!showVoiceTranscript)}
                  className="flex items-center gap-1 text-[10px] font-sans underline"
                >
                  {showVoiceTranscript ? 'مخفی کردن متن' : 'نمایش متن صدا'}
                </button>
              )}
            </div>

            {/* AI Voice-to-Text Transcript */}
            {message.voiceMeta.transcriptText && showVoiceTranscript && (
              <div
                className={`p-2 rounded-xl text-xs ${
                  isMyMessage ? 'bg-amber-800/30 text-slate-950' : 'bg-slate-900/70 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1 text-[10px] font-bold opacity-75 mb-0.5">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>متن پیاده‌سازی شده صوتی:</span>
                </div>
                <p className="italic font-sans">{message.voiceMeta.transcriptText}</p>
              </div>
            )}
          </div>
        )}

        {/* Content: Image */}
        {message.type === 'image' && message.fileMeta && (
          <div className="space-y-2">
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 max-h-72">
              <img
                src={message.fileMeta.fileUrl}
                alt={message.fileMeta.fileName}
                className="w-full h-auto object-cover hover:scale-105 transition-transform duration-300 cursor-pointer"
                referrerPolicy="no-referrer"
              />
            </div>
            {message.content && (
              <p className="text-sm font-sans whitespace-pre-wrap select-text">
                {message.content}
              </p>
            )}
          </div>
        )}

        {/* Content: File / Document */}
        {message.type === 'file' && message.fileMeta && (
          <div
            className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${
              isMyMessage ? 'bg-amber-800/30' : 'bg-slate-900/60'
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="overflow-hidden text-right">
                <p className="text-xs font-bold truncate">{message.fileMeta.fileName}</p>
                <p className="text-[10px] opacity-75 font-mono">
                  {(message.fileMeta.fileSize / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <a
              href={message.fileMeta.fileUrl}
              download={message.fileMeta.fileName}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200"
            >
              <Download className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Translation Banner */}
        {message.translation && (
          <div
            className={`mt-2 p-2 rounded-xl text-xs border ${
              isMyMessage
                ? 'bg-amber-900/20 border-amber-950/30 text-slate-950'
                : 'bg-purple-950/30 border-purple-800/40 text-purple-200'
            }`}
          >
            <div className="flex items-center justify-between font-bold text-[10px] mb-1">
              <span className="flex items-center gap-1">
                <Languages className="w-3 h-3 text-purple-400" />
                <span>ترجمه به {message.translation.targetLanguage}</span>
              </span>
              <button
                onClick={() => onToggleTranslation(message.id)}
                className="underline hover:opacity-80 text-[10px]"
              >
                {message.translation.isShowingTranslation ? 'مشاهده اصلی' : 'مشاهده ترجمه'}
              </button>
            </div>
            {message.translation.isShowingTranslation ? (
              <p className="font-sans leading-relaxed">{message.translation.translatedText}</p>
            ) : (
              <p className="font-sans opacity-80">{message.content}</p>
            )}
          </div>
        )}

        {/* Reactions List */}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(message.reactions).map(([emoji, userIds]) => (
              <span
                key={emoji}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold shadow-xs ${
                  isMyMessage
                    ? 'bg-slate-950/40 text-slate-100'
                    : 'bg-slate-900/90 text-slate-200 border border-slate-700'
                }`}
              >
                <span>{emoji}</span>
                <span className="text-[10px]">{(userIds as string[])?.length || 0}</span>
              </span>
            ))}
          </div>
        )}

        {/* Bubble Footer: Time + Transport Used + Delivery Checkmarks */}
        <div
          className={`flex items-center justify-end gap-1.5 mt-1.5 text-[10px] font-mono select-none ${
            isMyMessage ? 'text-slate-950/80' : 'text-slate-400'
          }`}
        >
          {message.isEdited && <span className="font-sans italic">ویرایش شده</span>}
          <span>{formatTime(message.timestamp)}</span>

          {/* Transport Badge */}
          <span className="scale-85 origin-right">
            <TransportBadge type={message.transportUsed} />
          </span>

          {/* Delivery Checkmarks (for sender) */}
          {isMyMessage && (
            <span className="ml-0.5">
              {message.status === 'sending' && <Clock className="w-3.5 h-3.5 animate-spin" />}
              {message.status === 'queued' && <Clock className="w-3.5 h-3.5 text-amber-300" />}
              {message.status === 'sent' && <Check className="w-3.5 h-3.5" />}
              {message.status === 'delivered' && <CheckCheck className="w-3.5 h-3.5 opacity-80" />}
              {message.status === 'read' && (
                <CheckCheck className="w-3.5 h-3.5 text-sky-400 font-bold" />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

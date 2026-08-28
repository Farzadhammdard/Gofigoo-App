import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  Smile,
  Paperclip,
  Image,
  FileText,
  Lock,
  Trash2,
  Sparkles,
  X,
  Pause,
  Play,
  Languages,
} from 'lucide-react';
import { AudioService, audioService } from '../../services/audioService';
import { AIService } from '../../services/aiService';

interface MessageInputProps {
  onSendMessage: (content: string, type?: 'text' | 'voice' | 'image' | 'file', extra?: any) => void;
  replyingMessage?: { id: string; senderName: string; textSnippet: string } | null;
  onCancelReply?: () => void;
}

const COMMON_EMOJIS = ['😊', '❤️', '👍', '🇦🇫', '🙏', '😂', '🔥', '✨', '🌹', '🕊️', '🤝', '💯', '🌸', '☕', '💡', '🎉'];

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  replyingMessage,
  onCancelReply,
}) => {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isLockedRecording, setIsLockedRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [liveAmplitudes, setLiveAmplitudes] = useState<number[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recordInterval = useRef<any>(null);

  // Audio Recording Timers
  useEffect(() => {
    if (isRecording) {
      recordInterval.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordInterval.current) clearInterval(recordInterval.current);
      setRecordDuration(0);
      setLiveAmplitudes([]);
    }
    return () => {
      if (recordInterval.current) clearInterval(recordInterval.current);
    };
  }, [isRecording]);

  const handleStartRecording = async () => {
    AudioService.playTone(600, 80);
    setIsRecording(true);
    setIsLockedRecording(false);
    await audioService.startRecording((amplitude) => {
      setLiveAmplitudes((prev) => [...prev.slice(-20), amplitude]);
    });
  };

  const handleStopAndSendVoice = async () => {
    AudioService.playTone(700, 100);
    setIsRecording(false);
    setIsLockedRecording(false);
    const audioData = await audioService.stopRecording();
    onSendMessage('[پیام صوتی]', 'voice', {
      voiceMeta: {
        durationSeconds: audioData.durationSeconds || Math.max(1, recordDuration),
        waveform: audioData.waveform,
        audioUrl: audioData.audioUrl,
        isTranscribed: true,
        transcriptText: 'پیام صوتی ضبط شده در گفتگو',
      },
    });
  };

  const handleCancelRecording = () => {
    AudioService.playTone(300, 100);
    setIsRecording(false);
    setIsLockedRecording(false);
    audioService.stopRecording();
  };

  const handleSendText = () => {
    if (!text.trim()) return;
    onSendMessage(text.trim(), 'text');
    setText('');
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
    setAiSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImg = file.type.startsWith('image/');
    const fileUrl = URL.createObjectURL(file);

    onSendMessage(file.name, isImg ? 'image' : 'file', {
      fileMeta: {
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
        fileUrl,
        transferProgress: 100,
      },
    });

    setShowAttachMenu(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Fetch AI Smart Reply Suggestions
  const handleFetchSmartReplies = async () => {
    setIsGeneratingAi(true);
    try {
      const suggestions = await AIService.processText(
        'smart_replies',
        replyingMessage?.textSnippet || text || 'سلام و درود'
      );
      if (Array.isArray(suggestions)) {
        setAiSuggestions(suggestions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="relative border-t border-slate-800 bg-slate-900/90 backdrop-blur-md p-3 space-y-2">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Replying Snippet Bar */}
      {replyingMessage && (
        <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-800/80 border border-slate-700 text-xs">
          <div className="flex items-center gap-2 overflow-hidden text-right">
            <span className="font-bold text-amber-400">پاسخ به {replyingMessage.senderName}:</span>
            <span className="text-slate-300 truncate max-w-xs">{replyingMessage.textSnippet}</span>
          </div>
          <button
            onClick={onCancelReply}
            className="p-1 rounded-full text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* AI Smart Suggestions Bar */}
      {aiSuggestions.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
          <span className="text-[10px] text-amber-400 font-bold shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> پاسخ هوشمند:
          </span>
          {aiSuggestions.map((sug, idx) => (
            <button
              key={idx}
              onClick={() => {
                setText(sug);
                setAiSuggestions([]);
              }}
              className="shrink-0 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs hover:bg-amber-500/25 transition-all"
            >
              {sug}
            </button>
          ))}
          <button
            onClick={() => setAiSuggestions([])}
            className="p-1 text-slate-500 hover:text-slate-300"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Emoji Picker Popup */}
      {showEmojiPicker && (
        <div className="absolute bottom-16 right-4 z-40 bg-slate-900 border border-slate-800 rounded-3xl p-3 shadow-2xl grid grid-cols-8 gap-2 animate-fadeIn">
          {COMMON_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => setText((prev) => prev + emoji)}
              className="text-xl p-1.5 hover:scale-125 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Attachment Menu Popup */}
      {showAttachMenu && (
        <div className="absolute bottom-16 right-12 z-40 bg-slate-900 border border-slate-800 rounded-3xl p-3 shadow-2xl flex flex-col gap-1 text-xs text-slate-200 animate-fadeIn min-w-[180px]">
          <button
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.accept = 'image/*,video/*';
                fileInputRef.current.click();
              }
            }}
            className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-800 transition-all text-right"
          >
            <Image className="w-4 h-4 text-emerald-400" />
            <span>تصویر یا ویدیو (Photo/Video)</span>
          </button>

          <button
            onClick={() => {
              if (fileInputRef.current) {
                fileInputRef.current.accept = '.pdf,.doc,.docx,.xlsx,.zip';
                fileInputRef.current.click();
              }
            }}
            className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-800 transition-all text-right"
          >
            <FileText className="w-4 h-4 text-sky-400" />
            <span>سند یا فایل فشرده (Document)</span>
          </button>

          <button
            onClick={handleFetchSmartReplies}
            className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-800 transition-all text-right text-amber-400 font-bold"
          >
            <Sparkles className="w-4 h-4" />
            <span>پیشنهاد پاسخ با هوش مصنوعی</span>
          </button>
        </div>
      )}

      {/* Main Input Control Bar */}
      <div className="flex items-center gap-2">
        {isRecording ? (
          /* Active Voice Recording UI */
          <div className="flex-1 flex items-center justify-between bg-slate-950 px-4 py-2.5 rounded-2xl border border-red-500/40 animate-pulse">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
              <span className="text-xs font-mono font-bold text-red-400">
                {Math.floor(recordDuration / 60)}:{(recordDuration % 60).toString().padStart(2, '0')}
              </span>
              {/* Waveform Bars */}
              <div className="flex items-center gap-0.5 h-6 w-32">
                {liveAmplitudes.map((amp, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-red-500 rounded-full transition-all duration-100"
                    style={{ height: `${Math.max(15, (amp / 100) * 100)}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCancelRecording}
                className="p-1.5 rounded-xl bg-slate-800 text-red-400 hover:bg-red-950 transition-all"
                title="لغو ضبط"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <button
                onClick={handleStopAndSendVoice}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md"
              >
                <Send className="w-3.5 h-3.5" />
                <span>ارسال صدا</span>
              </button>
            </div>
          </div>
        ) : (
          /* Normal Text Input UI */
          <>
            <div className="flex-1 flex items-center gap-1.5 bg-slate-950/80 rounded-2xl px-3 py-1.5 border border-slate-800 focus-within:border-amber-500/50 transition-all">
              {/* Emoji Picker Button */}
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-1.5 text-slate-400 hover:text-amber-400 transition-colors"
                title="ایموجی‌ها"
              >
                <Smile className="w-5 h-5" />
              </button>

              {/* Text Input */}
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="پیام خود را بنویسید..."
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none text-right font-sans"
              />

              {/* Attachment Button */}
              <button
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className="p-1.5 text-slate-400 hover:text-amber-400 transition-colors"
                title="پیوست فایل یا تصویر"
              >
                <Paperclip className="w-5 h-5" />
              </button>

              {/* AI Helper Trigger */}
              <button
                onClick={handleFetchSmartReplies}
                disabled={isGeneratingAi}
                className="p-1.5 text-amber-400 hover:text-amber-300 transition-transform active:scale-90"
                title="دستیار هوشمند پاسخگویی"
              >
                <Sparkles className={`w-5 h-5 ${isGeneratingAi ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Send or Voice Record Button */}
            {text.trim() ? (
              <button
                onClick={handleSendText}
                className="w-11 h-11 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
                title="ارسال پیام"
              >
                <Send className="w-5 h-5 rotate-180" />
              </button>
            ) : (
              <button
                onClick={handleStartRecording}
                className="w-11 h-11 rounded-2xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-400 flex items-center justify-center border border-slate-700 transition-all active:scale-95"
                title="برای ضبط صدا کلیک کنید"
              >
                <Mic className="w-5 h-5" />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

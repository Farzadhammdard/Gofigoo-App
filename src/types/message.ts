import { TransportType } from './transport';

export type MessageContentType = 'text' | 'voice' | 'image' | 'video' | 'file' | 'location';

export type DeliveryStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'queued';

export interface Reaction {
  emoji: string;
  userId: string;
  count: number;
}

export interface VoiceMetadata {
  durationSeconds: number;
  waveform: number[]; // e.g. Array of amplitude points 0-100
  audioUrl: string;
  isTranscribed?: boolean;
  transcriptText?: string;
}

export interface FileMetadata {
  fileName: string;
  fileSize: number; // bytes
  mimeType: string;
  fileUrl: string;
  transferProgress?: number; // 0 to 100
  isTransferPaused?: boolean;
}

export interface ReplySnippet {
  id: string;
  senderName: string;
  textSnippet: string;
  type: MessageContentType;
}

export interface TranslationData {
  originalLanguage?: string;
  targetLanguage: string;
  translatedText: string;
  isShowingTranslation: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  recipientId?: string; // For 1-on-1
  groupId?: string; // For Groups
  type: MessageContentType;
  content: string;
  timestamp: number;
  status: DeliveryStatus;
  transportUsed: TransportType;
  isEncrypted: boolean;
  isStarred?: boolean;
  isPinned?: boolean;
  replyTo?: ReplySnippet;
  reactions?: Record<string, string[]>; // emoji -> array of userIds
  translation?: TranslationData;
  voiceMeta?: VoiceMetadata;
  fileMeta?: FileMetadata;
  isEdited?: boolean;
  editedAt?: number;
  isDeletedForEveryone?: boolean;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  participantIds: string[];
  participantNames: Record<string, string>;
  participantAvatars: Record<string, string>;
  title: string;
  avatarUrl: string;
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: number;
  isPinned?: boolean;
  isArchived?: boolean;
  preferredTransport?: TransportType;
  activeRoute?: TransportType;
  groupMeta?: {
    adminIds: string[];
    description: string;
    inviteCode: string;
  };
}

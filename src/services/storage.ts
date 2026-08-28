import { UserProfile } from '../types/user';
import { Conversation, Message } from '../types/message';
import { SocialPost } from '../types/social';
import { CallLogItem } from '../types/call';
import { SyncQueueItem } from '../types/transport';
import { DiagnosticLog } from '../types/diagnostics';

const STORAGE_KEYS = {
  CURRENT_USER: 'goftegoo_current_user',
  ALL_USERS: 'goftegoo_users',
  CONVERSATIONS: 'goftegoo_conversations',
  MESSAGES: 'goftegoo_messages',
  SOCIAL_POSTS: 'goftegoo_social_posts',
  CALL_LOGS: 'goftegoo_call_logs',
  SYNC_QUEUE: 'goftegoo_sync_queue',
  DIAG_LOGS: 'goftegoo_diag_logs',
  APP_SETTINGS: 'goftegoo_settings',
};

// Afghan Default Seed Users
export const SEED_USERS: UserProfile[] = [
  {
    id: 'GFT-90412847',
    gftId: 'GFT-90412847',
    phone: '+93 79 123 4567',
    username: 'farzad',
    displayName: 'Farzad Hammdard (فرزاد)',
    bio: 'Lead Engineer & Architect at Goftegoo | Kabul, Afghanistan',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    isOnline: true,
    lastSeen: Date.now(),
    publicKeyFingerprint: '9A4F:B812:CC34:E901:54D2:71AB',
    deviceInfo: {
      platform: 'android',
      model: 'Pixel 8 Pro (Android 14)',
      nearbyBleSupported: true,
      wifiDirectSupported: true,
    },
  },
  {
    id: 'GFT-38194022',
    gftId: 'GFT-38194022',
    phone: '+93 70 987 6543',
    username: 'roya_kabul',
    displayName: 'Roya Ahmadi (رویا)',
    bio: 'Photographer & Software Developer in Herat & Kabul 📸',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    isOnline: true,
    lastSeen: Date.now() - 1000 * 60 * 5,
    publicKeyFingerprint: 'B18C:77EE:90FA:2231:66AA:8839',
    deviceInfo: {
      platform: 'android',
      model: 'Samsung Galaxy S24',
      nearbyBleSupported: true,
      wifiDirectSupported: true,
    },
  },
  {
    id: 'GFT-77291034',
    gftId: 'GFT-77291034',
    phone: '+93 78 555 1212',
    username: 'ahmad_noor',
    displayName: 'Ahmad Noor (احمد نور)',
    bio: 'Network & Mesh Protocol Enthusiast | Mazar-i-Sharif',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    isOnline: false,
    lastSeen: Date.now() - 1000 * 60 * 45,
    publicKeyFingerprint: 'EE43:AA11:4490:1928:FF54:3321',
    deviceInfo: {
      platform: 'android',
      model: 'Xiaomi 13T',
      nearbyBleSupported: true,
      wifiDirectSupported: true,
    },
  },
  {
    id: 'GFT-55102938',
    gftId: 'GFT-55102938',
    phone: '+93 77 444 8899',
    username: 'ziba_tech',
    displayName: 'Ziba Karimi (زیبا کریمی)',
    bio: 'Tech educator & Dari/Pashto translator',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    isOnline: true,
    lastSeen: Date.now() - 1000 * 60 * 12,
    publicKeyFingerprint: '44FA:1982:CD88:0012:AABB:5566',
    deviceInfo: {
      platform: 'ios',
      model: 'iPhone 15',
      nearbyBleSupported: true,
      wifiDirectSupported: false,
    },
  },
];

// Seed Conversations
export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_roya',
    type: 'direct',
    participantIds: ['GFT-90412847', 'GFT-38194022'],
    participantNames: {
      'GFT-90412847': 'Farzad Hammdard',
      'GFT-38194022': 'Roya Ahmadi (رویا)',
    },
    participantAvatars: {
      'GFT-90412847': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      'GFT-38194022': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    },
    title: 'Roya Ahmadi (رویا)',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    unreadCount: 1,
    updatedAt: Date.now() - 1000 * 60 * 3,
    isPinned: true,
    preferredTransport: 'nearby_p2p',
    activeRoute: 'nearby_p2p',
  },
  {
    id: 'conv_group_kabul_mesh',
    type: 'group',
    participantIds: ['GFT-90412847', 'GFT-38194022', 'GFT-77291034', 'GFT-55102938'],
    participantNames: {
      'GFT-90412847': 'Farzad',
      'GFT-38194022': 'Roya',
      'GFT-77291034': 'Ahmad Noor',
      'GFT-55102938': 'Ziba',
    },
    participantAvatars: {
      'GFT-90412847': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      'GFT-38194022': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
      'GFT-77291034': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
      'GFT-55102938': 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    },
    title: 'شبکه محلی گفتگو کابل (Mesh Hub)',
    avatarUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&auto=format&fit=crop&q=80',
    unreadCount: 0,
    updatedAt: Date.now() - 1000 * 60 * 20,
    isPinned: true,
    preferredTransport: 'local_lan',
    activeRoute: 'local_lan',
    groupMeta: {
      adminIds: ['GFT-90412847'],
      description: 'گروه توسعه‌دهندگان و آزمودن انتقال آفلاین پیام‌ها در شبکه محلی و P2P',
      inviteCode: 'GFT-KBL-MESH-77',
    },
  },
  {
    id: 'conv_ahmad',
    type: 'direct',
    participantIds: ['GFT-90412847', 'GFT-77291034'],
    participantNames: {
      'GFT-90412847': 'Farzad',
      'GFT-77291034': 'Ahmad Noor (احمد نور)',
    },
    participantAvatars: {
      'GFT-90412847': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
      'GFT-77291034': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    },
    title: 'Ahmad Noor (احمد نور)',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    unreadCount: 0,
    updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    isPinned: false,
    preferredTransport: 'online',
    activeRoute: 'online',
  },
];

// Seed Messages
export const SEED_MESSAGES: Record<string, Message[]> = {
  conv_roya: [
    {
      id: 'msg_1',
      conversationId: 'conv_roya',
      senderId: 'GFT-38194022',
      senderName: 'Roya Ahmadi',
      recipientId: 'GFT-90412847',
      type: 'text',
      content: 'سلام فرزاد صاحب! آیا تست انتقال پیام آفلاین P2P با موفقیت انجام شد؟',
      timestamp: Date.now() - 1000 * 60 * 15,
      status: 'read',
      transportUsed: 'nearby_p2p',
      isEncrypted: true,
      reactions: { '👍': ['GFT-90412847'] },
    },
    {
      id: 'msg_2',
      conversationId: 'conv_roya',
      senderId: 'GFT-90412847',
      senderName: 'Farzad Hammdard',
      recipientId: 'GFT-38194022',
      type: 'text',
      content: 'سلام رویا جان! بله، سیستم مسیر هوشمند وقتی اینترنت قطع بود مستقیماً از طریق Wi-Fi Direct و BLE به دستگاه شما متصل شد و پیام‌ها را در کمتر از ۱۲ میلی‌ثانیه تحویل داد.',
      timestamp: Date.now() - 1000 * 60 * 10,
      status: 'read',
      transportUsed: 'nearby_p2p',
      isEncrypted: true,
    },
    {
      id: 'msg_3',
      conversationId: 'conv_roya',
      senderId: 'GFT-38194022',
      senderName: 'Roya Ahmadi',
      recipientId: 'GFT-90412847',
      type: 'voice',
      content: '[پیام صوتی]',
      timestamp: Date.now() - 1000 * 60 * 5,
      status: 'delivered',
      transportUsed: 'nearby_p2p',
      isEncrypted: true,
      voiceMeta: {
        durationSeconds: 8,
        waveform: [20, 35, 60, 85, 95, 70, 45, 80, 100, 65, 30, 40, 25, 10],
        audioUrl: '',
        isTranscribed: true,
        transcriptText: 'بسیار عالی! من هم چند عکس از مناظر هرات و کابل آماده کرده‌ام که ارسال کنم.',
      },
      reactions: { '❤️': ['GFT-90412847'] },
    },
    {
      id: 'msg_4',
      conversationId: 'conv_roya',
      senderId: 'GFT-38194022',
      senderName: 'Roya Ahmadi',
      recipientId: 'GFT-90412847',
      type: 'image',
      content: 'نمایی از کابل زیبا در غروب آفتاب',
      timestamp: Date.now() - 1000 * 60 * 3,
      status: 'delivered',
      transportUsed: 'nearby_p2p',
      isEncrypted: true,
      fileMeta: {
        fileName: 'kabul_sunset_goftegoo.jpg',
        fileSize: 1842000,
        mimeType: 'image/jpeg',
        fileUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&auto=format&fit=crop&q=80',
        transferProgress: 100,
      },
    },
  ],
  conv_group_kabul_mesh: [
    {
      id: 'msg_g1',
      conversationId: 'conv_group_kabul_mesh',
      senderId: 'GFT-77291034',
      senderName: 'Ahmad Noor',
      groupId: 'conv_group_kabul_mesh',
      type: 'text',
      content: 'دوستان سلام! پروتکل عیب‌یابی گفتگو برای بررسی تاخیر شبکه محلی (LAN Latency) با موفقیت روی روترهای کابل تست شد.',
      timestamp: Date.now() - 1000 * 60 * 50,
      status: 'read',
      transportUsed: 'local_lan',
      isEncrypted: true,
      reactions: { '🚀': ['GFT-90412847', 'GFT-38194022'] },
    },
    {
      id: 'msg_g2',
      conversationId: 'conv_group_kabul_mesh',
      senderId: 'GFT-55102938',
      senderName: 'Ziba Karimi',
      groupId: 'conv_group_kabul_mesh',
      type: 'text',
      content: 'Good morning everyone! Translation engine now supports automatic Dari, Pashto, and English switching.',
      timestamp: Date.now() - 1000 * 60 * 30,
      status: 'read',
      transportUsed: 'online',
      isEncrypted: true,
      translation: {
        originalLanguage: 'English',
        targetLanguage: 'Persian / Dari',
        translatedText: 'صبح بخیر به همه! موتور ترجمه اکنون از تبدیل خودکار دری، پشتو و انگلیسی پشتیبانی می‌کند.',
        isShowingTranslation: true,
      },
    },
  ],
  conv_ahmad: [
    {
      id: 'msg_a1',
      conversationId: 'conv_ahmad',
      senderId: 'GFT-77291034',
      senderName: 'Ahmad Noor',
      recipientId: 'GFT-90412847',
      type: 'text',
      content: 'سلام فرزاد صاحب، آیا فایل مستندات معماری رمزنگاری پیام‌های آفلاین آماده است؟',
      timestamp: Date.now() - 1000 * 60 * 60 * 3,
      status: 'read',
      transportUsed: 'online',
      isEncrypted: true,
    },
  ],
};

// Seed Social Posts
export const SEED_POSTS: SocialPost[] = [
  {
    id: 'post_1',
    authorId: 'GFT-38194022',
    authorName: 'Roya Ahmadi',
    authorUsername: 'roya_kabul',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    authorUserId: 'GFT-38194022',
    authorGftId: 'GFT-38194022',
    locationTag: 'Kabul, Afghanistan (کابل، افغانستان)',
    locationName: 'کابل، افغانستان',
    imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1000&auto=format&fit=crop&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=1000&auto=format&fit=crop&q=80',
    caption: 'طلوع زیبای آفتاب در کوه‌های هندوکش و کابل باستانی. این تصویر مستقیماً از طریق شبکه گفتگوی محلی بدون نیاز به اینترنت جهانی بین همکاران به اشتراک گذاشته شد! 🇦🇫✨ #Afghanistan #Kabul #Goftegoo',
    timestamp: Date.now() - 1000 * 60 * 60 * 4,
    likesCount: 142,
    hasLiked: true,
    likedByCurrentUser: true,
    commentsCount: 18,
    sharesCount: 34,
    isSaved: true,
    savedByCurrentUser: true,
    comments: [
      {
        id: 'c1',
        authorId: 'GFT-90412847',
        authorName: 'Farzad Hammdard',
        authorUsername: 'farzad',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        text: 'فوق‌العاده زیباست رویا جان! وضوح تصویر و سرعت انتقال آفلاین بی‌نظیر است.',
        timestamp: Date.now() - 1000 * 60 * 60 * 3,
      },
      {
        id: 'c2',
        authorId: 'GFT-77291034',
        authorName: 'Ahmad Noor',
        authorUsername: 'ahmad_noor',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        text: 'ډېر ښکلی انځور دی! ژوندی او بریالی اوسئ.',
        timestamp: Date.now() - 1000 * 60 * 60 * 2,
      },
    ],
  },
  {
    id: 'post_2',
    authorId: 'GFT-77291034',
    authorName: 'Ahmad Noor',
    authorUsername: 'ahmad_noor',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    authorUserId: 'GFT-77291034',
    authorGftId: 'GFT-77291034',
    locationTag: 'Mazar-i-Sharif (مزار شریف)',
    locationName: 'مزار شریف، بلخ',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&auto=format&fit=crop&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000&auto=format&fit=crop&q=80',
    caption: 'مسجد کبود و معماری فیروزه‌ای مزار شریف. افتخار تاریخ و فرهنگ درخشان افغانستان. 🕌🕊️ #Mazar #Balkh #Heritage',
    timestamp: Date.now() - 1000 * 60 * 60 * 12,
    likesCount: 289,
    hasLiked: false,
    likedByCurrentUser: false,
    commentsCount: 31,
    sharesCount: 52,
    isSaved: false,
    savedByCurrentUser: false,
    comments: [],
  },
];

// Seed Call Logs
export const SEED_CALL_LOGS: CallLogItem[] = [
  {
    id: 'call_1',
    peerId: 'GFT-38194022',
    peerName: 'Roya Ahmadi (رویا)',
    peerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&auto=format&fit=crop&q=80',
    direction: 'incoming',
    timestamp: Date.now() - 1000 * 60 * 60 * 1,
    durationSeconds: 142,
    transportType: 'nearby_p2p',
  },
  {
    id: 'call_2',
    peerId: 'GFT-77291034',
    peerName: 'Ahmad Noor',
    peerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    direction: 'outgoing',
    timestamp: Date.now() - 1000 * 60 * 60 * 5,
    durationSeconds: 65,
    transportType: 'online',
  },
  {
    id: 'call_3',
    peerId: 'GFT-55102938',
    peerName: 'Ziba Karimi',
    peerAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    direction: 'missed',
    timestamp: Date.now() - 1000 * 60 * 60 * 24,
    durationSeconds: 0,
    transportType: 'online',
  },
];

// Local Database Storage Service Implementation
class LocalStorageService {
  private isInitialized = false;

  public init(): void {
    if (this.isInitialized) return;
    try {
      if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(SEED_USERS[0]));
      }
      if (!localStorage.getItem(STORAGE_KEYS.ALL_USERS)) {
        localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(SEED_USERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.CONVERSATIONS)) {
        localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(SEED_CONVERSATIONS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(SEED_MESSAGES));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SOCIAL_POSTS)) {
        localStorage.setItem(STORAGE_KEYS.SOCIAL_POSTS, JSON.stringify(SEED_POSTS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.CALL_LOGS)) {
        localStorage.setItem(STORAGE_KEYS.CALL_LOGS, JSON.stringify(SEED_CALL_LOGS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE)) {
        localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify([]));
      }
      if (!localStorage.getItem(STORAGE_KEYS.DIAG_LOGS)) {
        localStorage.setItem(STORAGE_KEYS.DIAG_LOGS, JSON.stringify([
          {
            id: 'log_0',
            timestamp: Date.now() - 10000,
            level: 'info',
            subsystem: 'SMART_ROUTER',
            message: 'Goftegoo Transport Engine initialized. Active transports: WebSocket + WebRTC P2P + BroadcastChannel.',
          },
        ]));
      }
      this.isInitialized = true;
    } catch (e) {
      console.warn('LocalStorage error during init:', e);
    }
  }

  // Current User
  public getCurrentUser(): UserProfile {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : SEED_USERS[0];
    } catch {
      return SEED_USERS[0];
    }
  }

  public setCurrentUser(user: UserProfile): void {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    this.saveUser(user);
  }

  public saveCurrentUser(user: UserProfile): void {
    this.setCurrentUser(user);
  }

  // All Users
  public getAllUsers(): UserProfile[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
      return data ? JSON.parse(data) : SEED_USERS;
    } catch {
      return SEED_USERS;
    }
  }

  public saveUser(user: UserProfile): void {
    const users = this.getAllUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) {
      users[idx] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
  }

  // Conversations
  public getConversations(): Conversation[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
      return data ? JSON.parse(data) : SEED_CONVERSATIONS;
    } catch {
      return SEED_CONVERSATIONS;
    }
  }

  public saveConversation(conv: Conversation): void {
    const list = this.getConversations();
    const idx = list.findIndex((c) => c.id === conv.id);
    if (idx >= 0) {
      list[idx] = conv;
    } else {
      list.unshift(conv);
    }
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(list));
  }

  // Messages
  public getMessages(conversationId: string): Message[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      const all: Record<string, Message[]> = data ? JSON.parse(data) : SEED_MESSAGES;
      return all[conversationId] || [];
    } catch {
      return SEED_MESSAGES[conversationId] || [];
    }
  }

  public saveMessage(message: Message): void {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
      const all: Record<string, Message[]> = data ? JSON.parse(data) : {};
      const convList = all[message.conversationId] || [];
      const idx = convList.findIndex((m) => m.id === message.id);
      if (idx >= 0) {
        convList[idx] = message;
      } else {
        convList.push(message);
      }
      all[message.conversationId] = convList;
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(all));

      // Update conversation last message & timestamp
      const convs = this.getConversations();
      const cIdx = convs.findIndex((c) => c.id === message.conversationId);
      if (cIdx >= 0) {
        convs[cIdx].lastMessage = message;
        convs[cIdx].updatedAt = message.timestamp;
        localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(convs));
      }
    } catch (e) {
      console.error('Error saving message to storage:', e);
    }
  }

  public updateMessageStatus(messageId: string, status: Message['status']): void {
    this.init();
    const data = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    if (!data) return;
    const all: Record<string, Message[]> = JSON.parse(data);
    for (const convId of Object.keys(all)) {
      const list = all[convId];
      const msg = list.find((m) => m.id === messageId);
      if (msg) {
        msg.status = status;
        localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(all));
        break;
      }
    }
  }

  // Social Posts
  public getSocialPosts(): SocialPost[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SOCIAL_POSTS);
      return data ? JSON.parse(data) : SEED_POSTS;
    } catch {
      return SEED_POSTS;
    }
  }

  public saveSocialPost(post: SocialPost): void {
    const posts = this.getSocialPosts();
    const idx = posts.findIndex((p) => p.id === post.id);
    if (idx >= 0) {
      posts[idx] = post;
    } else {
      posts.unshift(post);
    }
    localStorage.setItem(STORAGE_KEYS.SOCIAL_POSTS, JSON.stringify(posts));
  }

  // Call Logs
  public getCallLogs(): CallLogItem[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CALL_LOGS);
      const rawList: CallLogItem[] = data ? JSON.parse(data) : SEED_CALL_LOGS;
      
      // Deduplicate and ensure 100% unique keys across items
      const seenIds = new Set<string>();
      const sanitized: CallLogItem[] = [];

      for (let i = 0; i < rawList.length; i++) {
        const item = rawList[i];
        if (!item) continue;
        let id = item.id;
        if (!id || seenIds.has(id)) {
          id = `call_${item.timestamp || Date.now()}_${i}_${Math.random().toString(36).substring(2, 6)}`;
        }
        seenIds.add(id);
        sanitized.push({ ...item, id });
      }

      return sanitized;
    } catch {
      return SEED_CALL_LOGS;
    }
  }

  public saveCallLog(call: CallLogItem): void {
    const list = this.getCallLogs();
    const existingIndex = list.findIndex((c) => c.id === call.id);
    if (existingIndex >= 0) {
      list[existingIndex] = call;
    } else {
      list.unshift(call);
    }
    localStorage.setItem(STORAGE_KEYS.CALL_LOGS, JSON.stringify(list));
  }

  // Sync Queue (Offline Outbox)
  public getSyncQueue(): SyncQueueItem[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public addToSyncQueue(item: SyncQueueItem): void {
    const queue = this.getSyncQueue();
    queue.push(item);
    localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
  }

  public removeFromSyncQueue(queueId: string): void {
    const queue = this.getSyncQueue().filter((q) => q.id !== queueId);
    localStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(queue));
  }

  // Diagnostics Logs
  public getDiagLogs(): DiagnosticLog[] {
    this.init();
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DIAG_LOGS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public addDiagLog(log: Omit<DiagnosticLog, 'id'>): void {
    const logs = this.getDiagLogs();
    const newLog: DiagnosticLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      ...log,
    };
    logs.unshift(newLog);
    if (logs.length > 200) logs.pop();
    localStorage.setItem(STORAGE_KEYS.DIAG_LOGS, JSON.stringify(logs));
  }

  public clearDiagLogs(): void {
    localStorage.setItem(STORAGE_KEYS.DIAG_LOGS, JSON.stringify([]));
  }

  public clearCache(): void {
    localStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
    localStorage.removeItem(STORAGE_KEYS.DIAG_LOGS);
  }
}

export const storageService = new LocalStorageService();

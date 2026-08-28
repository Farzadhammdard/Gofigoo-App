import React, { useState, useEffect } from 'react';
import { UserProfile } from './types/user';
import { Conversation } from './types/message';
import { SocialPost } from './types/social';
import { CallLogItem, CallSession } from './types/call';
import { LanguageCode } from './types/i18n';
import { storageService, SEED_USERS } from './services/storage';
import { smartRouter } from './services/transport/SmartRouter';
import { callService } from './services/callService';

// UI Components
import { Header } from './components/common/Header';
import { TabBar, MainTab } from './components/common/TabBar';
import { ChatList } from './components/chat/ChatList';
import { ChatRoom } from './components/chat/ChatRoom';
import { NearbyRadar } from './components/nearby/NearbyRadar';
import { SocialFeed } from './components/social/SocialFeed';
import { CallHistoryList } from './components/calls/CallHistoryList';
import { CallScreen } from './components/calls/CallScreen';
import { ProfileView } from './components/profile/ProfileView';
import { DiagnosticsPanel } from './components/diagnostics/DiagnosticsPanel';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { AuthModal } from './components/auth/AuthModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentLang, setCurrentLang] = useState<LanguageCode>('fa');
  const [activeTab, setActiveTab] = useState<MainTab>('chats');
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);

  // Modals
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [activeCallSession, setActiveCallSession] = useState<CallSession | null>(null);

  // Live Data State
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [callLogs, setCallLogs] = useState<CallLogItem[]>([]);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [activeRoute, setActiveRoute] = useState(smartRouter.getBestRouteForRecipient(''));

  // Initialize App on Mount
  useEffect(() => {
    // 1. Load or Seed User
    let user = storageService.getCurrentUser();
    if (!user) {
      user = SEED_USERS[0]; // Ahmad Durrani
      storageService.setCurrentUser(user);
    }
    setCurrentUser(user);

    // 2. Load Initial Data
    setConversations(storageService.getConversations());
    setPosts(storageService.getSocialPosts());
    setCallLogs(storageService.getCallLogs());

    // 3. Initialize SmartRouter
    smartRouter.initialize(user.id);
    setIsSimulatedOffline(smartRouter.isSimulatedOffline());
    setActiveRoute(smartRouter.getBestRouteForRecipient(''));

    // 4. Subscribe to router events & incoming messages
    const unsubRouter = smartRouter.subscribe((event) => {
      if (event.type === 'message_received' || event.type === 'delivery_ack') {
        setConversations(storageService.getConversations());
      } else if (event.type === 'route_changed') {
        setActiveRoute(smartRouter.getBestRouteForRecipient(''));
      }
    });

    // 5. Subscribe to Voice Calls
    const unsubCalls = callService.subscribe((session) => {
      setActiveCallSession(session);
      if (!session) {
        setCallLogs(storageService.getCallLogs());
      }
    });

    return () => {
      unsubRouter();
      unsubCalls();
      smartRouter.dispose();
    };
  }, []);

  const handleRefreshData = () => {
    setConversations(storageService.getConversations());
    setPosts(storageService.getSocialPosts());
    setCallLogs(storageService.getCallLogs());
  };

  const handleToggleOfflineSimulation = () => {
    const next = !isSimulatedOffline;
    smartRouter.setSimulatedOffline(next);
    setIsSimulatedOffline(next);
    setActiveRoute(smartRouter.getBestRouteForRecipient(''));
  };

  const handleLanguageChange = (lang: LanguageCode) => {
    setCurrentLang(lang);
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.lang = lang;
  };

  // If user is not logged in
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <AuthModal
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            smartRouter.initialize(user.id);
            handleRefreshData();
          }}
        />
      </div>
    );
  }

  // Active Direct Conversation Room View
  if (activeConversation) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
        <ChatRoom
          conversation={activeConversation}
          currentUser={currentUser}
          onBack={() => {
            setActiveConversation(null);
            handleRefreshData();
          }}
        />

        {/* Voice Call Overlay */}
        {activeCallSession && <CallScreen session={activeCallSession} />}
      </div>
    );
  }

  const unreadTotal = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* Top Application Header */}
      <Header
        currentLang={currentLang}
        onLanguageChange={handleLanguageChange}
        onOpenSearch={() => setShowSearch(true)}
        onOpenDiagnostics={() => setShowDiagnostics(true)}
        activeRoute={activeRoute}
        isSimulatedOffline={isSimulatedOffline}
        onToggleOfflineSimulation={handleToggleOfflineSimulation}
      />

      {/* Main Tabbed Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'chats' && (
          <ChatList
            conversations={conversations}
            currentUser={currentUser}
            onSelectConversation={(conv) => setActiveConversation(conv)}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'nearby' && (
          <NearbyRadar
            currentUser={currentUser}
            onStartDirectChat={(conv) => setActiveConversation(conv)}
          />
        )}

        {activeTab === 'social' && (
          <SocialFeed
            posts={posts}
            currentUser={currentUser}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'calls' && (
          <CallHistoryList
            currentUser={currentUser}
            callLogs={callLogs}
            onRefresh={handleRefreshData}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            currentLang={currentLang}
            onLanguageChange={handleLanguageChange}
            onLogout={() => setCurrentUser(null)}
            onOpenDiagnostics={() => setShowDiagnostics(true)}
          />
        )}
      </main>

      {/* Bottom Mobile Tab Bar */}
      <TabBar
        activeTab={activeTab}
        onTabSelect={(tab) => setActiveTab(tab)}
        currentLang={currentLang}
        unreadCount={unreadTotal}
      />

      {/* Diagnostics Suite Modal */}
      {showDiagnostics && (
        <DiagnosticsPanel onClose={() => setShowDiagnostics(false)} />
      )}

      {/* Global Search Modal */}
      {showSearch && (
        <GlobalSearchModal
          onClose={() => setShowSearch(false)}
          onSelectUser={(user) => {
            const existing = conversations.find(
              (c) => c.type === 'direct' && c.participantIds.includes(user.id)
            );
            if (existing) {
              setActiveConversation(existing);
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
              handleRefreshData();
              setActiveConversation(newConv);
            }
          }}
          onSelectConversation={(convId) => {
            const conv = conversations.find((c) => c.id === convId);
            if (conv) setActiveConversation(conv);
          }}
        />
      )}

      {/* Active Voice Call Screen Overlay */}
      {activeCallSession && <CallScreen session={activeCallSession} />}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { PeerDevice } from '../../types/transport';
import { UserProfile } from '../../types/user';
import { Conversation } from '../../types/message';
import {
  Radio,
  Wifi,
  ShieldCheck,
  Zap,
  Lock,
  MessageSquare,
  Phone,
  Power,
  RefreshCw,
  Signal,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { smartRouter } from '../../services/transport/SmartRouter';
import { storageService } from '../../services/storage';
import { callService } from '../../services/callService';

interface NearbyRadarProps {
  currentUser: UserProfile;
  onStartDirectChat: (conversation: Conversation) => void;
}

export const NearbyRadar: React.FC<NearbyRadarProps> = ({
  currentUser,
  onStartDirectChat,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredPeers, setDiscoveredPeers] = useState<PeerDevice[]>([]);
  const [activePinModalPeer, setActivePinModalPeer] = useState<PeerDevice | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [isPairing, setIsPairing] = useState(false);

  useEffect(() => {
    // Initial peers
    setDiscoveredPeers(smartRouter.nearbyP2PTransport.getDiscoveredPeers());

    const unsub = smartRouter.subscribe((event) => {
      if (event.type === 'peer_discovered') {
        setDiscoveredPeers(smartRouter.nearbyP2PTransport.getDiscoveredPeers());
      } else if (event.type === 'connection_request') {
        // Auto open pairing modal for incoming request
        const peer = smartRouter.nearbyP2PTransport.getDiscoveredPeers().find((p) => p.userId === event.data.fromUserId);
        if (peer) {
          setActivePinModalPeer(peer);
        }
      }
    });

    return () => unsub();
  }, []);

  const handleToggleScan = async () => {
    if (isScanning) {
      await smartRouter.nearbyP2PTransport.stopDiscovery();
      setIsScanning(false);
    } else {
      setIsScanning(true);
      await smartRouter.nearbyP2PTransport.startDiscovery();
      setDiscoveredPeers(smartRouter.nearbyP2PTransport.getDiscoveredPeers());
    }
  };

  const handleConnectClick = (peer: PeerDevice) => {
    setActivePinModalPeer(peer);
    setEnteredPin(peer.verificationPin || '849201');
  };

  const handleConfirmPairing = async () => {
    if (!activePinModalPeer) return;
    setIsPairing(true);
    await smartRouter.nearbyP2PTransport.requestConnection(activePinModalPeer.peerId, enteredPin);
    setIsPairing(false);
    setActivePinModalPeer(null);
    setDiscoveredPeers(smartRouter.nearbyP2PTransport.getDiscoveredPeers());
  };

  const handleStartChatWithPeer = (peer: PeerDevice) => {
    const existing = storageService.getConversations().find(
      (c) => c.type === 'direct' && c.participantIds.includes(peer.userId)
    );

    if (existing) {
      onStartDirectChat(existing);
    } else {
      const newConv: Conversation = {
        id: `conv_p2p_${currentUser.id}_${peer.userId}`,
        type: 'direct',
        participantIds: [currentUser.id, peer.userId],
        participantNames: {
          [currentUser.id]: currentUser.displayName,
          [peer.userId]: peer.displayName,
        },
        participantAvatars: {
          [currentUser.id]: currentUser.avatarUrl,
          [peer.userId]: peer.avatarUrl,
        },
        title: peer.displayName,
        avatarUrl: peer.avatarUrl,
        unreadCount: 0,
        updatedAt: Date.now(),
        preferredTransport: 'nearby_p2p',
        activeRoute: 'nearby_p2p',
      };
      storageService.saveConversation(newConv);
      onStartDirectChat(newConv);
    }
  };

  const handleStartVoiceCallWithPeer = (peer: PeerDevice) => {
    callService.startCall(peer.userId, peer.displayName, peer.avatarUrl, 'nearby_p2p');
  };

  const connectedCount = discoveredPeers.filter((p) => p.connectionState === 'connected').length;

  return (
    <div className="space-y-5 pb-24 max-w-2xl mx-auto">
      {/* Top Section / Header */}
      <div className="bg-gradient-to-bl from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="text-base font-bold text-slate-100">
                رادار کشف آفلاین (Nearby P2P)
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              ارتباط مستقیم دستگاه به دستگاه بدون نیاز به اینترنت، سیم‌کارت یا سرور
            </p>
          </div>

          {/* Toggle Scan Power Button */}
          <button
            onClick={handleToggleScan}
            className={`px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95 ${
              isScanning
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{isScanning ? 'توقف جستجو' : 'شروع اسکن محیط'}</span>
          </button>
        </div>

        {/* Visual Concentric Radar Canvas */}
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 mx-auto my-4 flex items-center justify-center">
          {/* Radar Circles */}
          <div className="absolute inset-0 rounded-full border border-emerald-500/10" />
          <div className="absolute inset-6 rounded-full border border-emerald-500/20" />
          <div className="absolute inset-12 rounded-full border border-emerald-500/30" />
          <div className="absolute inset-20 rounded-full border border-emerald-500/40" />

          {/* Sweep Animation */}
          {isScanning && (
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-emerald-500/20 to-transparent animate-spin"
              style={{ animationDuration: '3s' }}
            />
          )}

          {/* Center User Node */}
          <div className="relative z-10 w-14 h-14 rounded-full bg-slate-950 p-1 border-2 border-amber-400 shadow-xl shadow-amber-400/20 flex items-center justify-center">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.displayName}
              className="w-full h-full rounded-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Orbital Discovered Peer Dots */}
          {discoveredPeers.map((peer, idx) => {
            const angle = (idx / Math.max(1, discoveredPeers.length)) * (2 * Math.PI);
            const radius = 65 + (idx % 3) * 15;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <div
                key={peer.peerId}
                onClick={() => handleConnectClick(peer)}
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                }}
                className={`absolute w-9 h-9 rounded-full p-0.5 shadow-md cursor-pointer transition-transform hover:scale-125 ${
                  peer.connectionState === 'connected'
                    ? 'bg-emerald-500 border-2 border-emerald-400 animate-pulse'
                    : 'bg-slate-800 border border-slate-600'
                }`}
                title={`${peer.displayName} (${peer.estimatedDistanceMeters}m)`}
              >
                <img
                  src={peer.avatarUrl}
                  alt={peer.displayName}
                  className="w-full h-full rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            );
          })}
        </div>

        {/* Live Network Bandwidth & Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs">
          <div className="p-2 rounded-2xl bg-slate-950/60">
            <span className="text-[10px] text-slate-400 block">دستگاه‌های متصل</span>
            <span className="text-sm font-bold text-emerald-400">{connectedCount} دستگاه</span>
          </div>
          <div className="p-2 rounded-2xl bg-slate-950/60">
            <span className="text-[10px] text-slate-400 block">پروتکل فعال</span>
            <span className="text-sm font-bold text-slate-200">Wi-Fi Direct / BLE</span>
          </div>
          <div className="p-2 rounded-2xl bg-slate-950/60">
            <span className="text-[10px] text-slate-400 block">پهنای باند مستقیم</span>
            <span className="text-sm font-bold text-amber-400">25+ Mbps</span>
          </div>
        </div>
      </div>

      {/* Discovered Peer Devices List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Radio className="w-4 h-4 text-emerald-400" />
            <span>دستگاه‌های اطراف شما ({discoveredPeers.length})</span>
          </h3>
          <span className="text-xs text-slate-400">فاصله تقریبی بر اساس RSSI</span>
        </div>

        {discoveredPeers.length === 0 ? (
          <div className="p-8 rounded-3xl bg-slate-900/40 border border-slate-800/60 text-center text-slate-400 space-y-2">
            <p className="text-xs">
              هنوز دستگاهی در اطراف شناسایی نشده است. دکمه «شروع اسکن محیط» را بزنید.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {discoveredPeers.map((peer) => {
              const isConnected = peer.connectionState === 'connected';

              return (
                <div
                  key={peer.peerId}
                  className={`p-4 rounded-3xl border transition-all ${
                    isConnected
                      ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg'
                      : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={peer.avatarUrl}
                          alt={peer.displayName}
                          className="w-12 h-12 rounded-2xl object-cover border border-slate-700"
                          referrerPolicy="no-referrer"
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                            isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                          }`}
                        />
                      </div>

                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-100">{peer.displayName}</h4>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400">
                            @{peer.username}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                          <span className="flex items-center gap-1 text-emerald-400 font-mono">
                            <Signal className="w-3.5 h-3.5" />
                            {peer.rssi} dBm
                          </span>
                          <span>•</span>
                          <span>حدود {peer.estimatedDistanceMeters} متر</span>
                          <span>•</span>
                          <span className="text-amber-400 font-semibold">{peer.protocol}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions: Connect / Chat / Call */}
                    <div className="flex items-center gap-2">
                      {isConnected ? (
                        <>
                          <button
                            onClick={() => handleStartVoiceCallWithPeer(peer)}
                            className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/40 transition-all"
                            title="تماس صوتی آفلاین P2P"
                          >
                            <Phone className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleStartChatWithPeer(peer)}
                            className="px-3 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>ارسال پیام</span>
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleConnectClick(peer)}
                          className="px-3.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
                        >
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>درخواست جفت‌سازی</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cryptographic PIN Pairing Handshake Modal */}
      {activePinModalPeer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>تایید کد امنیتی جفت‌سازی P2P</span>
              </h3>
              <button
                onClick={() => setActivePinModalPeer(null)}
                className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center space-y-2">
              <img
                src={activePinModalPeer.avatarUrl}
                alt={activePinModalPeer.displayName}
                className="w-16 h-16 rounded-3xl mx-auto object-cover border-2 border-amber-400 shadow-lg"
                referrerPolicy="no-referrer"
              />
              <h4 className="text-base font-bold text-slate-100">{activePinModalPeer.displayName}</h4>
              <p className="text-xs text-slate-400">
                جهت جلوگیری از استراق سمع و حمله مرد میانی (MITM)، کد ۶ رقمی امنیتی زیر را با دستگاه مقابل تطبیق دهید:
              </p>
            </div>

            {/* Verification PIN Display */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/40 text-center space-y-1">
              <span className="text-xs text-amber-400 font-semibold block">کد تایید اتصال امن</span>
              <span className="text-3xl font-mono font-black text-amber-300 tracking-widest">
                {enteredPin}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleConfirmPairing}
                disabled={isPairing}
                className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                {isPairing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 stroke-[3]" />
                )}
                <span>کد تطابق دارد (اتصال امن)</span>
              </button>
              <button
                onClick={() => setActivePinModalPeer(null)}
                className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                لغو
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

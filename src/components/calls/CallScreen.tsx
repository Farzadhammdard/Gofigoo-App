import React, { useState, useEffect } from 'react';
import { CallSession } from '../../types/call';
import { callService } from '../../services/callService';
import { TransportBadge } from '../common/TransportBadge';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PhoneOff,
  Phone,
  ShieldCheck,
  Radio,
  Globe,
  Bluetooth,
} from 'lucide-react';

interface CallScreenProps {
  session: CallSession;
}

export const CallScreen: React.FC<CallScreenProps> = ({ session }) => {
  const [pulseRings, setPulseRings] = useState([40, 70, 95, 60]);

  useEffect(() => {
    let interval: any = null;
    if (session.state === 'active') {
      interval = setInterval(() => {
        setPulseRings([
          Math.floor(30 + Math.random() * 70),
          Math.floor(30 + Math.random() * 70),
          Math.floor(30 + Math.random() * 70),
          Math.floor(30 + Math.random() * 70),
        ]);
      }, 300);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [session.state]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex flex-col justify-between p-6 animate-fadeIn">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-400">تماس صوتی رمزنگاری شده سرتاسری</span>
        </div>
        <TransportBadge type={session.transportType} showDetails />
      </div>

      {/* Center Avatar & Animated Audio Aura */}
      <div className="flex flex-col items-center justify-center space-y-6">
        <div className="relative flex items-center justify-center">
          {/* Animated Acoustic Concentric Rings */}
          {session.state === 'active' && (
            <>
              <div
                className="absolute rounded-full border border-emerald-500/20 transition-all duration-300"
                style={{ width: `${140 + pulseRings[0]}px`, height: `${140 + pulseRings[0]}px` }}
              />
              <div
                className="absolute rounded-full border border-amber-500/20 transition-all duration-300"
                style={{ width: `${160 + pulseRings[1]}px`, height: `${160 + pulseRings[1]}px` }}
              />
            </>
          )}

          <img
            src={session.peerAvatar}
            alt={session.peerName}
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-amber-400/80 shadow-2xl shadow-amber-500/20 relative z-10"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="text-center space-y-1 z-10">
          <h2 className="text-2xl font-bold tracking-tight text-slate-100">{session.peerName}</h2>
          <p className="text-sm font-mono text-amber-400">
            {session.state === 'active'
              ? formatDuration(session.durationSeconds)
              : session.state === 'outgoing_ringing'
              ? 'در حال برقراری تماس...'
              : session.state === 'incoming_ringing'
              ? 'تماس ورودی...'
              : 'تماس پایان یافت'}
          </p>
          <p className="text-xs text-slate-400">
            {session.transportType === 'nearby_p2p'
              ? 'انتقال مستقیم Nearby P2P (بدون اینترنت و دیتا)'
              : 'پروتکل WebRTC ابری'}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="max-w-xs mx-auto w-full space-y-6">
        {session.state === 'incoming_ringing' ? (
          /* Accept or Reject for Incoming Calls */
          <div className="flex items-center justify-around">
            <button
              onClick={() => callService.endCall('rejected')}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-xl shadow-red-600/30 transition-transform active:scale-90"
              title="رد تماس"
            >
              <PhoneOff className="w-7 h-7" />
            </button>

            <button
              onClick={() => callService.acceptCall()}
              className="w-16 h-16 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-xl shadow-emerald-600/30 transition-transform active:scale-90 animate-bounce"
              title="پاسخ به تماس"
            >
              <Phone className="w-7 h-7" />
            </button>
          </div>
        ) : (
          /* Active Call Controls */
          <div className="space-y-6">
            <div className="flex items-center justify-around">
              {/* Mute Toggle */}
              <button
                onClick={() => callService.toggleMute()}
                className={`p-4 rounded-full border transition-all ${
                  session.isMuted
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title="میکروفون"
              >
                {session.isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
              </button>

              {/* Speaker Toggle */}
              <button
                onClick={() => callService.toggleSpeaker()}
                className={`p-4 rounded-full border transition-all ${
                  session.isSpeakerOn
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title="بلندگو"
              >
                {session.isSpeakerOn ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
              </button>

              {/* Bluetooth / Audio Route */}
              <button
                onClick={() =>
                  callService.setAudioRoute(
                    session.audioRoute === 'bluetooth' ? 'speaker' : 'bluetooth'
                  )
                }
                className={`p-4 rounded-full border transition-all ${
                  session.audioRoute === 'bluetooth'
                    ? 'bg-sky-500 text-white border-sky-400'
                    : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title="بلوتوث صوتی"
              >
                <Bluetooth className="w-6 h-6" />
              </button>
            </div>

            {/* End Call Button */}
            <button
              onClick={() => callService.endCall('ended')}
              className="w-full py-4 rounded-3xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <PhoneOff className="w-5 h-5" />
              <span>قطع تماس</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

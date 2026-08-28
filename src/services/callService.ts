import { CallSession, CallState, AudioRoute, CallLogItem } from '../types/call';
import { TransportType } from '../types/transport';
import { storageService } from './storage';
import { AudioService } from './audioService';

export type CallEventCallback = (session: CallSession | null) => void;

export class CallService {
  private currentSession: CallSession | null = null;
  private timer: any = null;
  private listeners: Set<CallEventCallback> = new Set();
  private isEndingCall: boolean = false;

  public getCurrentSession(): CallSession | null {
    return this.currentSession;
  }

  private generateCallId(): string {
    return `call_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  public startCall(peerId: string, peerName: string, peerAvatar: string, transportType: TransportType = 'nearby_p2p'): void {
    this.isEndingCall = false;
    this.currentSession = {
      id: this.generateCallId(),
      peerId,
      peerName,
      peerAvatar,
      isIncoming: false,
      state: 'outgoing_ringing',
      durationSeconds: 0,
      isMuted: false,
      isSpeakerOn: true,
      audioRoute: 'speaker',
      transportType,
      networkQuality: 'excellent',
    };
    this.emitChange();
    AudioService.playTone(480, 400);

    // Simulate peer answering after 2.5 seconds
    setTimeout(() => {
      if (this.currentSession && this.currentSession.state === 'outgoing_ringing') {
        this.currentSession.state = 'active';
        this.currentSession.startTime = Date.now();
        this.startDurationTimer();
        this.emitChange();
        AudioService.playTone(620, 150);
      }
    }, 2500);
  }

  public receiveIncomingCall(peerId: string, peerName: string, peerAvatar: string, transportType: TransportType = 'nearby_p2p'): void {
    this.isEndingCall = false;
    this.currentSession = {
      id: this.generateCallId(),
      peerId,
      peerName,
      peerAvatar,
      isIncoming: true,
      state: 'incoming_ringing',
      durationSeconds: 0,
      isMuted: false,
      isSpeakerOn: false,
      audioRoute: 'earpiece',
      transportType,
      networkQuality: 'excellent',
    };
    this.emitChange();
    AudioService.playTone(520, 300);
  }

  public acceptCall(): void {
    if (!this.currentSession) return;
    this.currentSession.state = 'active';
    this.currentSession.startTime = Date.now();
    this.startDurationTimer();
    this.emitChange();
    AudioService.playTone(600, 150);
  }

  public endCall(reason: 'ended' | 'rejected' | 'missed' = 'ended'): void {
    if (!this.currentSession || this.isEndingCall) return;
    this.isEndingCall = true;

    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }

    const duration = this.currentSession.durationSeconds;
    const logItem: CallLogItem = {
      id: this.currentSession.id,
      peerId: this.currentSession.peerId,
      peerName: this.currentSession.peerName,
      peerAvatar: this.currentSession.peerAvatar,
      direction: this.currentSession.isIncoming ? (duration > 0 ? 'incoming' : 'missed') : 'outgoing',
      timestamp: Date.now(),
      durationSeconds: duration,
      transportType: this.currentSession.transportType,
    };
    storageService.saveCallLog(logItem);

    this.currentSession.state = reason;
    this.emitChange();

    setTimeout(() => {
      this.currentSession = null;
      this.isEndingCall = false;
      this.emitChange();
    }, 800);
  }

  public toggleMute(): void {
    if (this.currentSession) {
      this.currentSession.isMuted = !this.currentSession.isMuted;
      this.emitChange();
    }
  }

  public toggleSpeaker(): void {
    if (this.currentSession) {
      this.currentSession.isSpeakerOn = !this.currentSession.isSpeakerOn;
      this.currentSession.audioRoute = this.currentSession.isSpeakerOn ? 'speaker' : 'earpiece';
      this.emitChange();
    }
  }

  public setAudioRoute(route: AudioRoute): void {
    if (this.currentSession) {
      this.currentSession.audioRoute = route;
      this.currentSession.isSpeakerOn = route === 'speaker';
      this.emitChange();
    }
  }

  private startDurationTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.currentSession && this.currentSession.state === 'active') {
        this.currentSession.durationSeconds += 1;
        this.emitChange();
      }
    }, 1000);
  }

  public subscribe(cb: CallEventCallback): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emitChange(): void {
    for (const cb of this.listeners) {
      cb(this.currentSession);
    }
  }
}

export const callService = new CallService();

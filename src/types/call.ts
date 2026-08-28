import { TransportType } from './transport';

export type CallState = 'idle' | 'outgoing_ringing' | 'incoming_ringing' | 'connecting' | 'active' | 'ended' | 'rejected' | 'missed';

export type AudioRoute = 'earpiece' | 'speaker' | 'bluetooth';

export interface CallSession {
  id: string;
  peerId: string;
  peerName: string;
  peerAvatar: string;
  isIncoming: boolean;
  state: CallState;
  startTime?: number;
  durationSeconds: number;
  isMuted: boolean;
  isSpeakerOn: boolean;
  audioRoute: AudioRoute;
  transportType: TransportType;
  networkQuality: 'excellent' | 'good' | 'poor';
}

export interface CallLogItem {
  id: string;
  peerId: string;
  peerName: string;
  peerAvatar: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  timestamp: number;
  durationSeconds: number;
  transportType: TransportType;
}

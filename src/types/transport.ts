export type TransportType = 'online' | 'local_lan' | 'nearby_p2p' | 'mesh';

export type TransportStatus = 'connected' | 'connecting' | 'disconnected' | 'idle' | 'scanning' | 'error';

export interface TransportCapabilities {
  supportsRealtime: boolean;
  supportsLargeFiles: boolean;
  maxRangeMeters?: number;
  requiresInternet: boolean;
  bandwidthKbps?: number;
}

export interface PeerDevice {
  peerId: string; // Internal device ID or address
  userId?: string; // Goftegoo User ID if announced
  displayName: string;
  username?: string;
  avatarUrl?: string;
  transportType: TransportType;
  rssi: number; // e.g. -45 dBm
  estimatedDistanceMeters: number;
  connectionState: 'discovered' | 'connecting' | 'connected' | 'rejected' | 'disconnected';
  protocol: 'BLE_ADVERT' | 'WIFI_DIRECT' | 'WEBRTC_DATA' | 'LAN_MDNS';
  verificationPin?: string; // 6-digit security code for pairing
}

export interface RouteMetrics {
  selectedTransport: TransportType;
  latencyMs: number;
  isEncrypted: boolean;
  hopCount: number;
  routeQuality: 'excellent' | 'good' | 'fair' | 'offline_queued';
}

export interface SyncQueueItem {
  id: string;
  messageId: string;
  recipientId: string;
  timestamp: number;
  attempts: number;
  lastAttemptAt?: number;
  preferredTransport?: TransportType;
  payload: any;
}
